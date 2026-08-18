import crypto from 'crypto';
import express from 'express';
import pool from '../db/pool.js';

const router = express.Router();

function verifySignature(req) {
  const appSecret = process.env.WHATSAPP_APP_SECRET;
  if (!appSecret) return true;

  const signature = req.get('x-hub-signature-256');
  const expected = `sha256=${crypto.createHmac('sha256', appSecret).update(req.rawBody || '').digest('hex')}`;
  if (!signature || signature.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}

router.get('/', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token && token === process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }

  return res.sendStatus(403);
});

router.post('/', async (req, res) => {
  if (!verifySignature(req)) return res.sendStatus(403);

  // Meta expects a fast 200 response. Each message is stored idempotently using its WhatsApp ID.
  res.sendStatus(200);

  try {
    const changes = req.body?.entry?.flatMap(entry => entry.changes || []) || [];
    for (const change of changes) {
      if (change.field !== 'messages') continue;
      const value = change.value || {};
      for (const message of value.messages || []) {
        await saveIncomingMessage(value, message);
      }
    }
  } catch (error) {
    console.error('WhatsApp webhook error:', error);
  }
});

async function saveIncomingMessage(value, message) {
  const orgSlug = process.env.WHATSAPP_ORG_SLUG;
  if (!orgSlug) throw new Error('Falta WHATSAPP_ORG_SLUG');

  const phone = message.from;
  const profileName = value.contacts?.find(contact => contact.wa_id === phone)?.profile?.name || phone;
  const content = message.type === 'text' ? message.text?.body : `[${message.type || 'mensaje'}]`;
  if (!phone || !content || !message.id) return;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const orgResult = await client.query('SELECT id FROM organizations WHERE slug = $1', [orgSlug]);
    const org = orgResult.rows[0];
    if (!org) throw new Error(`No existe la organizaci\u00f3n configurada: ${orgSlug}`);

    const contactResult = await client.query(
      'SELECT id FROM contacts WHERE org_id = $1 AND phone = $2 LIMIT 1',
      [org.id, phone]
    );
    let contact = contactResult.rows[0];
    if (!contact) {
      const created = await client.query(
        `INSERT INTO contacts (org_id, name, phone, channel, last_seen)
         VALUES ($1, $2, $3, 'whatsapp', NOW()) RETURNING id`,
        [org.id, profileName, phone]
      );
      contact = created.rows[0];
    } else {
      await client.query('UPDATE contacts SET name = $1, last_seen = NOW() WHERE id = $2', [profileName, contact.id]);
    }

    const previous = await client.query(
      `SELECT id FROM conversations
       WHERE org_id = $1 AND contact_id = $2 AND channel = 'whatsapp' AND status IN ('waiting', 'open')
       ORDER BY last_message_at DESC LIMIT 1`,
      [org.id, contact.id]
    );
    let conversation = previous.rows[0];
    if (!conversation) {
      const queue = await client.query('SELECT id FROM queues WHERE org_id = $1 ORDER BY created_at ASC LIMIT 1', [org.id]);
      const created = await client.query(
        `INSERT INTO conversations (org_id, contact_id, queue_id, channel, status)
         VALUES ($1, $2, $3, 'whatsapp', 'waiting') RETURNING id`,
        [org.id, contact.id, queue.rows[0]?.id || null]
      );
      conversation = created.rows[0];
    }

    const inserted = await client.query(
      `INSERT INTO messages (conversation_id, sender_type, content, type, external_id)
       VALUES ($1, 'contact', $2, $3, $4)
       ON CONFLICT (external_id) DO NOTHING RETURNING *`,
      [conversation.id, content, message.type || 'text', message.id]
    );

    if (inserted.rows[0]) {
      await client.query(
        `UPDATE conversations
         SET last_message = $1, last_message_at = NOW(), unread_count = unread_count + 1, status = 'waiting'
         WHERE id = $2`,
        [content, conversation.id]
      );
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export default router;

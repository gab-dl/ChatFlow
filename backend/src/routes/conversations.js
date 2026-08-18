import express from 'express';
import pool from '../db/pool.js';
import { authenticate } from '../middleware/auth.js';
import { isWhatsAppConfigured, sendWhatsAppTextMessage } from '../services/whatsappService.js';

const router = express.Router();

// Get all conversations
router.get('/', authenticate, async (req, res) => {
  const { status, queue_id } = req.query;
  const { org_id } = req.user;

  let query = `
    SELECT c.*, 
      ct.name as contact_name, ct.phone as contact_phone, ct.channel as contact_channel,
      a.name as agent_name,
      q.name as queue_name, q.color as queue_color
    FROM conversations c
    LEFT JOIN contacts ct ON c.contact_id = ct.id
    LEFT JOIN agents a ON c.agent_id = a.id
    LEFT JOIN queues q ON c.queue_id = q.id
    WHERE c.org_id = $1
  `;
  const params = [org_id];

  if (status) { query += ` AND c.status = $${params.length + 1}`; params.push(status); }
  if (queue_id) { query += ` AND c.queue_id = $${params.length + 1}`; params.push(queue_id); }

  query += ' ORDER BY c.last_message_at DESC';

  try {
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener conversaciones' });
  }
});

// Get single conversation with messages
router.get('/:id', authenticate, async (req, res) => {
  const { id } = req.params;
  const { org_id } = req.user;

  try {
    const conv = await pool.query(
      `SELECT c.*, ct.name as contact_name, ct.phone as contact_phone, ct.channel as contact_channel,
        a.name as agent_name, q.name as queue_name
       FROM conversations c
       LEFT JOIN contacts ct ON c.contact_id = ct.id
       LEFT JOIN agents a ON c.agent_id = a.id
       LEFT JOIN queues q ON c.queue_id = q.id
       WHERE c.id = $1 AND c.org_id = $2`,
      [id, org_id]
    );

    if (!conv.rows[0]) return res.status(404).json({ error: 'Conversación no encontrada' });

    const messages = await pool.query(
      'SELECT * FROM messages WHERE conversation_id = $1 ORDER BY created_at ASC',
      [id]
    );

    // Mark as read
    await pool.query('UPDATE conversations SET unread_count = 0 WHERE id = $1', [id]);
    await pool.query('UPDATE messages SET is_read = true WHERE conversation_id = $1 AND sender_type = $2', [id, 'contact']);

    res.json({ conversation: conv.rows[0], messages: messages.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener la conversación' });
  }
});

// Send message
router.post('/:id/messages', authenticate, async (req, res) => {
  const { id } = req.params;
  const { content, type = 'text' } = req.body;
  const { id: agent_id, org_id } = req.user;

  try {
    const conversation = await pool.query(
      `SELECT c.id, c.channel, ct.phone AS contact_phone
       FROM conversations c
       JOIN contacts ct ON ct.id = c.contact_id
       WHERE c.id = $1 AND c.org_id = $2`,
      [id, org_id]
    );
    if (!conversation.rows[0]) return res.status(404).json({ error: 'Conversaci\u00f3n no encontrada' });
    if (!content?.trim()) return res.status(400).json({ error: 'El mensaje no puede estar vac\u00edo' });

    if (conversation.rows[0].channel === 'whatsapp') {
      if (!conversation.rows[0].contact_phone) {
        return res.status(400).json({ error: 'El contacto no tiene un n\u00famero de WhatsApp' });
      }
      if (!isWhatsAppConfigured()) {
        return res.status(503).json({ error: 'WhatsApp todav\u00eda no est\u00e1 configurado en el servidor' });
      }
      await sendWhatsAppTextMessage(conversation.rows[0].contact_phone, content.trim());
    }

    const msg = await pool.query(
      `INSERT INTO messages (conversation_id, sender_type, sender_id, content, type)
       VALUES ($1, 'agent', $2, $3, $4) RETURNING *`,
      [id, agent_id, content.trim(), type]
    );

    await pool.query(
      `UPDATE conversations SET last_message = $1, last_message_at = NOW(), status = 'open', agent_id = $2
       WHERE id = $3`,
      [content.trim(), agent_id, id]
    );

    // Emit via socket
    const io = req.app.get('io');
    io.to(`org_${org_id}`).emit('new_message', { conversation_id: id, message: msg.rows[0] });

    res.json(msg.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al enviar mensaje' });
  }
});

// Update status
router.patch('/:id/status', authenticate, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const { org_id } = req.user;

  try {
    const result = await pool.query(
      `UPDATE conversations SET status = $1, resolved_at = $2 WHERE id = $3 AND org_id = $4 RETURNING *`,
      [status, status === 'resolved' ? new Date() : null, id, org_id]
    );

    const io = req.app.get('io');
    io.to(`org_${org_id}`).emit('conversation_updated', result.rows[0]);

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Error al actualizar estado' });
  }
});

// Create conversation (simulate incoming)
router.post('/', authenticate, async (req, res) => {
  const { contact_id, queue_id, channel = 'whatsapp', subject } = req.body;
  const { org_id } = req.user;

  try {
    const result = await pool.query(
      `INSERT INTO conversations (org_id, contact_id, queue_id, channel, subject, status)
       VALUES ($1, $2, $3, $4, $5, 'waiting') RETURNING *`,
      [org_id, contact_id, queue_id, channel, subject]
    );

    const io = req.app.get('io');
    io.to(`org_${org_id}`).emit('new_conversation', result.rows[0]);

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Error al crear conversación' });
  }
});

export default router;

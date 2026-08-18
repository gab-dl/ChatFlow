import express from 'express';
import pool from '../db/pool.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  const { org_id } = req.user;
  const { search } = req.query;
  let query = 'SELECT * FROM contacts WHERE org_id = $1';
  const params = [org_id];
  if (search) {
    query += ` AND (name ILIKE $2 OR phone ILIKE $2 OR email ILIKE $2)`;
    params.push(`%${search}%`);
  }
  query += ' ORDER BY name ASC';
  const result = await pool.query(query, params);
  res.json(result.rows);
});

router.post('/', authenticate, async (req, res) => {
  const { name, phone, email, channel = 'whatsapp', tags = [], notes } = req.body;
  const { org_id } = req.user;
  try {
    const result = await pool.query(
      'INSERT INTO contacts (org_id, name, phone, email, channel, tags, notes) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *',
      [org_id, name, phone, email, channel, tags, notes]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Error al crear contacto' });
  }
});

router.put('/:id', authenticate, async (req, res) => {
  const { id } = req.params;
  const { name, phone, email, tags, notes } = req.body;
  const { org_id } = req.user;
  const result = await pool.query(
    'UPDATE contacts SET name=$1, phone=$2, email=$3, tags=$4, notes=$5 WHERE id=$6 AND org_id=$7 RETURNING *',
    [name, phone, email, tags, notes, id, org_id]
  );
  res.json(result.rows[0]);
});

router.delete('/:id', authenticate, async (req, res) => {
  const { id } = req.params;
  const { org_id } = req.user;
  await pool.query('DELETE FROM contacts WHERE id=$1 AND org_id=$2', [id, org_id]);
  res.json({ success: true });
});

export default router;

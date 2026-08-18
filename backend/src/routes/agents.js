import express from 'express';
import bcrypt from 'bcryptjs';
import pool from '../db/pool.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  const { org_id } = req.user;
  const result = await pool.query(
    'SELECT id, name, email, role, is_online, avatar_url, created_at FROM agents WHERE org_id = $1 ORDER BY name',
    [org_id]
  );
  res.json(result.rows);
});

router.post('/', authenticate, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Sin permisos' });
  const { name, email, password, role = 'agent' } = req.body;
  const { org_id } = req.user;
  const hash = await bcrypt.hash(password, 10);
  try {
    const result = await pool.query(
      'INSERT INTO agents (org_id, name, email, password_hash, role) VALUES ($1,$2,$3,$4,$5) RETURNING id, name, email, role',
      [org_id, name, email, hash, role]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ error: 'El email ya existe' });
  }
});

router.get('/stats', authenticate, async (req, res) => {
  const { org_id } = req.user;
  const stats = await pool.query(
    `SELECT
      COUNT(*) FILTER (WHERE status = 'waiting') as waiting,
      COUNT(*) FILTER (WHERE status = 'open') as open,
      COUNT(*) FILTER (WHERE status = 'resolved') as resolved,
      COUNT(*) as total
     FROM conversations WHERE org_id = $1`,
    [org_id]
  );
  const agents = await pool.query(
    'SELECT COUNT(*) FILTER (WHERE is_online) as online, COUNT(*) as total FROM agents WHERE org_id = $1',
    [org_id]
  );
  res.json({ conversations: stats.rows[0], agents: agents.rows[0] });
});

export default router;

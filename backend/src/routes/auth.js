import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../db/pool.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'chatflow_secret_dev';

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await pool.query(
      'SELECT a.*, o.name as org_name, o.slug as org_slug FROM agents a JOIN organizations o ON a.org_id = o.id WHERE a.email = $1',
      [email]
    );
    const agent = result.rows[0];
    if (!agent) return res.status(401).json({ error: 'Credenciales incorrectas' });

    const valid = await bcrypt.compare(password, agent.password_hash);
    if (!valid) return res.status(401).json({ error: 'Credenciales incorrectas' });

    // Set online
    await pool.query('UPDATE agents SET is_online = true WHERE id = $1', [agent.id]);

    const token = jwt.sign(
      { id: agent.id, org_id: agent.org_id, role: agent.role, name: agent.name, email: agent.email },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({
      token,
      agent: {
        id: agent.id,
        name: agent.name,
        email: agent.email,
        role: agent.role,
        org_name: agent.org_name,
        org_slug: agent.org_slug
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error interno' });
  }
});

// Register (first setup)
router.post('/setup', async (req, res) => {
  const { org_name, org_slug, agent_name, email, password } = req.body;
  try {
    // Check if org exists
    const existing = await pool.query('SELECT id FROM organizations WHERE slug = $1', [org_slug]);
    if (existing.rows.length > 0) return res.status(400).json({ error: 'La organización ya existe' });

    const hash = await bcrypt.hash(password, 10);

    const orgResult = await pool.query(
      'INSERT INTO organizations (name, slug) VALUES ($1, $2) RETURNING id',
      [org_name, org_slug]
    );
    const orgId = orgResult.rows[0].id;

    await pool.query(
      'INSERT INTO agents (org_id, name, email, password_hash, role) VALUES ($1, $2, $3, $4, $5)',
      [orgId, agent_name, email, hash, 'admin']
    );

    // Create default queue
    await pool.query(
      'INSERT INTO queues (org_id, name, color) VALUES ($1, $2, $3)',
      [orgId, 'General', '#6366f1']
    );

    res.json({ success: true, message: 'Organización creada correctamente' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al crear la organización' });
  }
});

// Me
router.get('/me', async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'No autorizado' });
  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    res.json(decoded);
  } catch {
    res.status(401).json({ error: 'Token inválido' });
  }
});

export default router;

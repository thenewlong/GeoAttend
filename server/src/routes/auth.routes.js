// server/src/routes/auth.routes.js
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/login', async (req, res, next) => {
  try {
    const { identifier, password } = req.body || {};
    const cleanIdentifier = String(identifier || '').trim();
    const rawPassword = String(password || '');

    if (!cleanIdentifier || !rawPassword) {
      return res.status(400).json({ error: 'Identifier and password are required' });
    }

    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET environment variable is missing');
      return res.status(500).json({ error: 'Server authentication configuration error' });
    }

    const q = await pool.query(
      `SELECT id, name, email, password_hash, role, dept, designation, phone, join_date, is_active
       FROM employees
       WHERE LOWER(email) = LOWER($1) OR LOWER(id::text) = LOWER($1)
       LIMIT 1`,
      [cleanIdentifier]
    );

    const user = q.rows[0];
    if (!user || !user.is_active) {
      return res.status(401).json({ error: 'Invalid credentials or inactive account' });
    }

    const valid = await bcrypt.compare(rawPassword, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // 30 days persistent login token
    const token = jwt.sign(
      { id: user.id, employee_id: user.id, name: user.name, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        dept: user.dept,
        designation: user.designation,
        phone: user.phone,
        join_date: user.join_date,
      },
    });
  } catch (err) {
    return next(err);
  }
});

// Auto-login verification endpoint when user reopens web app
router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const userId = req.user?.id ?? req.user?.employee_id;
    const q = await pool.query(
      `SELECT id, name, email, role, dept, designation, phone, join_date, is_active
       FROM employees
       WHERE id::text = $1
       LIMIT 1`,
      [String(userId)]
    );

    const user = q.rows[0];
    if (!user || !user.is_active) {
      return res.status(401).json({ error: 'Account inactive or not found' });
    }

    return res.json({ user });
  } catch (err) {
    return next(err);
  }
});

export default router;
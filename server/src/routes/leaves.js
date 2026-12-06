// routes/leaves.js
import express from 'express';
import { pool, ensureLeaveTable } from '../db.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Ensure table exists once on first request
let tableReady = false;
router.use(async (req, res, next) => {
  if (!tableReady) {
    try {
      await ensureLeaveTable();
      tableReady = true;
    } catch (err) {
      console.error('Table init error:', err);
    }
  }
  next();
});

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * POST /api/leaves/submit
 * Employee submits AI-drafted or edited leave / regularization application
 */
router.post('/submit', requireAuth, async (req, res) => {
  try {
    const {
      request_type,
      subject,
      body,
      from_date,
      to_date,
      raw_keywords,
    } = req.body;

    const employeeId = String(req.user.employee_id || req.user.id || '').trim();
    const employeeName = String(req.user.name || 'Employee').trim();

    if (!employeeId) {
      return res.status(400).json({ error: 'Employee ID missing in session' });
    }

    if (!subject?.trim() || !body?.trim()) {
      return res.status(400).json({ error: 'Subject and application body are required' });
    }

    const today = new Date().toISOString().slice(0, 10);
    const startDate = DATE_REGEX.test(String(from_date || '')) ? from_date : today;
    const endDate = DATE_REGEX.test(String(to_date || '')) ? to_date : startDate;

    if (endDate < startDate) {
      return res.status(400).json({ error: 'to_date cannot be earlier than from_date' });
    }

    const insertQuery = `
      INSERT INTO leave_requests (
        employee_id,
        employee_name,
        request_type,
        subject,
        body,
        from_date,
        to_date,
        raw_keywords,
        status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'PENDING')
      RETURNING *
    `;

    const values = [
      employeeId,
      employeeName,
      String(request_type || 'Leave / Regularization').trim().slice(0, 60),
      subject.trim().slice(0, 255),
      body.trim(),
      startDate,
      endDate,
      raw_keywords ? String(raw_keywords).trim().slice(0, 500) : null,
    ];

    const { rows } = await pool.query(insertQuery, values);

    return res.status(201).json({
      message: 'Application sent to Admin successfully',
      request: rows[0],
    });
  } catch (err) {
    console.error('POST /api/leaves/submit error:', err);
    return res.status(500).json({ error: 'Failed to submit leave request' });
  }
});

/**
 * GET /api/leaves
 * - Admin gets all requests (optional ?status=PENDING|APPROVED|REJECTED)
 * - Employee gets only their own requests
 */
router.get('/', requireAuth, async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const statusFilter = String(req.query.status || '').toUpperCase();
    const validStatuses = ['PENDING', 'APPROVED', 'REJECTED'];

    const conditions = [];
    const params = [];

    if (!isAdmin) {
      params.push(String(req.user.employee_id || req.user.id));
      conditions.push(`employee_id = $${params.length}`);
    }

    if (validStatuses.includes(statusFilter)) {
      params.push(statusFilter);
      conditions.push(`status = $${params.length}`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const query = `
      SELECT *
      FROM leave_requests
      ${whereClause}
      ORDER BY created_at DESC, id DESC
    `;

    const { rows } = await pool.query(query, params);
    return res.status(200).json({ requests: rows });
  } catch (err) {
    console.error('GET /api/leaves error:', err);
    return res.status(500).json({ error: 'Failed to load leave requests' });
  }
});

/**
 * PATCH /api/leaves/:id/decision
 * Admin approves or rejects a leave / regularization request
 * Body: { decision: 'APPROVED' | 'REJECTED', admin_remark?: string }
 */
router.patch('/:id/decision', requireAuth, requireAdmin, async (req, res) => {
  try {
    const requestId = Number(req.params.id);
    if (!Number.isInteger(requestId) || requestId <= 0) {
      return res.status(400).json({ error: 'Invalid request ID' });
    }

    const decision = String(req.body.decision || req.body.status || '').toUpperCase();
    if (!['APPROVED', 'REJECTED'].includes(decision)) {
      return res.status(400).json({
        error: "Invalid decision. Use 'APPROVED' or 'REJECTED'.",
      });
    }

    const remark =
      req.body.admin_remark !== undefined && req.body.admin_remark !== null
        ? String(req.body.admin_remark).trim().slice(0, 500)
        : null;

    const reviewerName = String(req.user.name || req.user.email || 'Admin').trim();

    const updateQuery = `
      UPDATE leave_requests
      SET
        status = $1,
        admin_remark = COALESCE($2, admin_remark),
        reviewed_by = $3,
        reviewed_at = NOW()
      WHERE id = $4
      RETURNING *
    `;

    const { rows } = await pool.query(updateQuery, [
      decision,
      remark,
      reviewerName,
      requestId,
    ]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Leave request not found' });
    }

    return res.status(200).json({
      message: `Request ${decision.toLowerCase()} successfully`,
      request: rows[0],
    });
  } catch (err) {
    console.error('PATCH /api/leaves/:id/decision error:', err);
    return res.status(500).json({ error: 'Failed to update leave request status' });
  }
});

export default router;
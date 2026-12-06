// server/src/routes/leaves.routes.js
import express from 'express';
import { pool, ensureLeaveTable } from '../db.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const ALLOWED_STATUSES = ['PENDING', 'APPROVED', 'REJECTED'];
const ALLOWED_DECISIONS = ['APPROVED', 'REJECTED'];

let tableReady = false;
let tableInitPromise = null;

async function initLeavesTableOnce() {
  if (tableReady) return;
  if (!tableInitPromise) {
    tableInitPromise = (async () => {
      await ensureLeaveTable();
      tableReady = true;
    })().finally(() => {
      tableInitPromise = null;
    });
  }
  await tableInitPromise;
}

router.use(async (req, res, next) => {
  try {
    await initLeavesTableOnce();
    return next();
  } catch (err) {
    console.error('Leave table initialization failed:', err);
    return res.status(500).json({ error: 'Database table initialization failed' });
  }
});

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
    } = req.body || {};

    const employeeId = String(req.user?.employee_id || req.user?.id || '').trim();
    const employeeName = String(req.user?.name || 'Employee').trim();

    if (!employeeId) {
      return res.status(400).json({ error: 'Employee ID missing in session' });
    }

    if (!String(subject || '').trim() || !String(body || '').trim()) {
      return res.status(400).json({ error: 'Subject and application body are required' });
    }

    const today = new Date().toISOString().slice(0, 10);
    const startDate = DATE_REGEX.test(String(from_date || '').trim())
      ? String(from_date).trim()
      : today;
    const endDate = DATE_REGEX.test(String(to_date || '').trim())
      ? String(to_date).trim()
      : startDate;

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
      String(subject).trim().slice(0, 255),
      String(body).trim(),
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
    const isAdmin = String(req.user?.role || '').toLowerCase() === 'admin';
    const statusFilter = String(req.query.status || '').trim().toUpperCase();

    const conditions = [];
    const params = [];

    if (!isAdmin) {
      const employeeId = String(req.user?.employee_id || req.user?.id || '').trim();
      if (!employeeId) {
        return res.status(400).json({ error: 'Employee ID missing in session' });
      }
      params.push(employeeId);
      conditions.push(`employee_id = $${params.length}`);
    }

    if (ALLOWED_STATUSES.includes(statusFilter)) {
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

    const bodyData = req.body || {};
    const decision = String(bodyData.decision || bodyData.status || '').trim().toUpperCase();
    if (!ALLOWED_DECISIONS.includes(decision)) {
      return res.status(400).json({
        error: "Invalid decision. Use 'APPROVED' or 'REJECTED'.",
      });
    }

    const remark =
      bodyData.admin_remark !== undefined && bodyData.admin_remark !== null
        ? String(bodyData.admin_remark).trim().slice(0, 500)
        : null;

    const reviewerName = String(req.user?.name || req.user?.email || 'Admin').trim();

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
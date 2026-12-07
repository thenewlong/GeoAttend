// routes/attendance.route.js
import express from 'express';
import crypto from 'crypto';
import pool from '../src/db.js'; // Apne db pool path ke hisaab se adjust karein

const router = express.Router();

const CAMPUS_LAT = 23.865;
const CAMPUS_LNG = 91.3353;
const ALLOWED_RADIUS = 7600; // meters

function parseIncomingBody(rawBody) {
  let payload = rawBody ?? {};

  if (typeof payload === 'string') {
    const trimmed = payload.trim();
    if (!trimmed) return {};
    payload = JSON.parse(trimmed);
  }

  // Handle double-encoded JSON strings ("{\"lat\":...}")
  if (typeof payload === 'string') {
    const trimmedInner = payload.trim();
    payload = trimmedInner ? JSON.parse(trimmedInner) : {};
  }

  return payload && typeof payload === 'object' ? payload : {};
}

function calculateDistanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371e3;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)));
}

async function uploadSelfieToImgBB(selfieBase64) {
  const apiKey = String(process.env.IMGBB_API_KEY || '').trim();
  if (!apiKey) {
    const err = new Error('IMGBB_API_KEY is not configured on server');
    err.statusCode = 500;
    throw err;
  }

  if (!selfieBase64 || typeof selfieBase64 !== 'string') {
    const err = new Error('Selfie image is required');
    err.statusCode = 400;
    throw err;
  }

  const cleanBase64 = selfieBase64
    .replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '')
    .trim();

  if (!cleanBase64) {
    const err = new Error('Invalid selfie image data');
    err.statusCode = 400;
    throw err;
  }

  const formData = new URLSearchParams();
  formData.append('key', apiKey);
  formData.append('image', cleanBase64);
  formData.append('name', `worksyhq_${Date.now()}`);

  const imgbbRes = await fetch('https://api.imgbb.com/1/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formData.toString(),
  });

  const rawText = await imgbbRes.text();
  let imgbbJson = null;
  try {
    imgbbJson = JSON.parse(rawText);
  } catch {
    imgbbJson = null;
  }

  if (!imgbbRes.ok || !imgbbJson?.success) {
    const err = new Error('Internal upload error');
    err.statusCode = 502;
    err.details =
      imgbbJson?.error?.message ||
      rawText.slice(0, 250) ||
      `ImgBB HTTP ${imgbbRes.status}`;
    throw err;
  }

  return (
    imgbbJson.data?.display_url ||
    imgbbJson.data?.url ||
    imgbbJson.data?.image?.url ||
    ''
  );
}

router.post('/', async (req, res) => {
  try {
    let body;
    try {
      body = parseIncomingBody(req.body);
    } catch (parseErr) {
      return res.status(400).json({
        error: 'Invalid JSON payload in attendance request',
        details: parseErr?.message || 'Malformed request body',
      });
    }

    const lat = Number(body.lat);
    const lng = Number(body.lng);
    const accuracy = Number(body.accuracy ?? 0);
    const selfieBase64 = body.selfieBase64;

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return res.status(400).json({ error: 'Valid GPS latitude and longitude are required.' });
    }

    const distanceMeters = calculateDistanceMeters(lat, lng, CAMPUS_LAT, CAMPUS_LNG);
    if (distanceMeters > ALLOWED_RADIUS) {
      return res.status(400).json({
        error: `Outside allowed campus radius (${distanceMeters}m away; limit ${ALLOWED_RADIUS}m).`,
      });
    }

    const selfieUrl = await uploadSelfieToImgBB(selfieBase64);
    const refCode = `WSQ-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const userId = req.user?.id || req.user?.userId || body.userId || null;
    const now = new Date();
    const attendanceDate = now.toISOString().slice(0, 10);
    const checkInTime = now.toTimeString().slice(0, 8);

    // Apne attendance table ke columns ke hisaab se column names adjust karein
    const insertQuery = `
      INSERT INTO attendance_records (
        user_id,
        attendance_date,
        check_in_time,
        lat,
        lng,
        accuracy_meters,
        distance_meters,
        selfie_url,
        ref_code,
        status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *
    `;

    const values = [
      userId,
      attendanceDate,
      checkInTime,
      lat,
      lng,
      Number.isFinite(accuracy) ? accuracy : 0,
      distanceMeters,
      selfieUrl,
      refCode,
      'Present',
    ];

    const result = await pool.query(insertQuery, values);
    const record = result.rows[0];

    return res.status(201).json({ record });
  } catch (err) {
    console.error('POST /api/attendance error:', err);
    const statusCode = err?.statusCode || 500;
    return res.status(statusCode).json({
      error: err?.message || 'Internal upload error',
      ...(err?.details ? { details: err.details } : {}),
    });
  }
});

export default router;
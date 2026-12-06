import jwt from 'jsonwebtoken';

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;

  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET environment variable is missing');
    return res.status(500).json({ error: 'Server authentication configuration error' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = {
      ...decoded,
      id: decoded.id ?? decoded.userId ?? decoded.employee_id ?? null,
      employee_id: decoded.employee_id ?? decoded.employeeId ?? decoded.id ?? null,
      name: decoded.name || decoded.full_name || 'Employee',
      role: String(decoded.role || 'employee').toLowerCase(),
    };
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  if (String(req.user.role || '').toLowerCase() !== 'admin') {
    return res.status(403).json({ error: 'Administrator access required' });
  }

  return next();
}
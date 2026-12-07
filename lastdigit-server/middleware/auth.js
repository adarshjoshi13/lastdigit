require('dotenv').config();

const ADMIN_USER = Object.freeze({
  id: 0,
  name: 'Admin',
  email: 'admin@local',
  role: 'admin',
  isActive: true,
});

const hasValidAdminKey = (req) => {
  const adminKey = req.headers['x-admin-key'];
  return Boolean(process.env.ADMIN_API_KEY && adminKey && adminKey === process.env.ADMIN_API_KEY);
};

/**
 * Protect routes — verify Admin API Key (X-Admin-Key: <ADMIN_API_KEY>).
 */
const protect = (req, res, next) => {
  const adminKey = req.headers['x-admin-key'];
  if (!adminKey) {
    return res.status(401).json({ success: false, message: 'Admin key required. Provide X-Admin-Key header.' });
  }

  if (!hasValidAdminKey(req)) {
    return res.status(403).json({ success: false, message: 'Invalid admin key.' });
  }

  req.user = { ...ADMIN_USER };
  return next();
};

/**
 * Optional auth — attaches synthetic admin req.user if valid X-Admin-Key is provided.
 */
const optionalAuth = (req, _res, next) => {
  if (hasValidAdminKey(req)) {
    req.user = { ...ADMIN_USER };
  }
  return next();
};

/**
 * Restrict to admin role only.
 */
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') return next();
  return res.status(403).json({ success: false, message: 'Admin access required.' });
};

module.exports = { protect, optionalAuth, adminOnly };

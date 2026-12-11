import { RevokedToken, User } from '../../database/models/index.js';
import { hashToken, verifyToken } from '../utils/auth.js';

/**
 * Express middleware that validates a Bearer JWT from the Authorization header
 * and attaches the authenticated user document to `req.user`.
 */
export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const [scheme, token] = authHeader.split(' ');

    if (scheme !== 'Bearer' || !token) {
      return res.status(401).json({ message: 'Authentication token is required.' });
    }

    const payload = verifyToken(token);
    if (!payload?.sub) {
      return res.status(401).json({ message: 'Invalid or expired authentication token.' });
    }

    const isRevoked = await RevokedToken.exists({ tokenHash: hashToken(token) });
    if (isRevoked) {
      return res.status(401).json({ message: 'Session has been signed out. Please sign in again.' });
    }

    const user = await User.findById(payload.sub).select('-passwordHash');
    if (!user) {
      return res.status(401).json({ message: 'Authenticated user no longer exists.' });
    }

    req.user = user;
    req.auth = payload;
    req.authToken = token;
    return next();
  } catch (error) {
    return next(error);
  }
}

/**
 * Express middleware that attaches `req.user` when a valid Bearer JWT is provided,
 * but allows unauthenticated requests to proceed as guests without error.
 */
export async function optionalAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const [scheme, token] = authHeader.split(' ');

    if (scheme !== 'Bearer' || !token) {
      return next();
    }

    const payload = verifyToken(token);
    if (!payload?.sub) {
      return next();
    }

    const isRevoked = await RevokedToken.exists({ tokenHash: hashToken(token) });
    if (isRevoked) {
      return next();
    }

    const user = await User.findById(payload.sub).select('-passwordHash');
    if (user) {
      req.user = user;
      req.auth = payload;
      req.authToken = token;
    }
    return next();
  } catch {
    return next();
  }
}

/**
 * Express middleware that ensures the authenticated user has the `admin` role.
 * Must be used after `requireAuth`.
 */
export function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required.' });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admin privileges are required.' });
  }

  return next();
}

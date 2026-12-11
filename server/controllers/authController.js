import { RevokedToken, User } from '../../database/models/index.js';
import { computeInitials, hashPassword, hashToken, signToken, verifyPassword } from '../utils/auth.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeUser(userDoc) {
  return {
    id: userDoc._id.toString(),
    name: userDoc.name,
    email: userDoc.email,
    role: userDoc.role,
    initials: userDoc.initials,
  };
}

function validateRegisterInput(body) {
  const errors = {};
  const rawName = typeof body?.name === 'string' ? body.name : body?.fullName;
  const name = typeof rawName === 'string' ? rawName.trim() : '';
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';

  if (name.length < 2) {
    errors.name = 'Full name must be at least 2 characters.';
  } else if (name.length > 100) {
    errors.name = 'Full name must not exceed 100 characters.';
  }

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  } else if (password.length > 128) {
    errors.password = 'Password must not exceed 128 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    name,
    email,
    password,
  };
}

/**
 * POST /api/auth/register
 * Creates a new user account in MongoDB and returns a session token + user profile.
 */
export async function register(req, res, next) {
  try {
    const { isValid, errors, name, email, password } = validateRegisterInput(req.body);
    if (!isValid) {
      const firstError = Object.values(errors)[0] || 'Invalid registration details.';
      return res.status(400).json({ message: firstError, errors });
    }

    const existingUser = await User.findOne({ email }).lean();
    if (existingUser) {
      return res.status(409).json({
        message: 'An account with this email already exists.',
        errors: { email: 'An account with this email already exists.' },
      });
    }

    const passwordHash = await hashPassword(password);
    const initials = computeInitials(name);

    const createdUser = await User.create({
      name,
      email,
      passwordHash,
      role: 'user',
      initials,
    });

    const token = signToken({
      sub: createdUser._id.toString(),
      email: createdUser.email,
      role: createdUser.role,
    });

    return res.status(201).json({
      message: 'Account created successfully.',
      token,
      user: sanitizeUser(createdUser),
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        message: 'An account with this email already exists.',
        errors: { email: 'An account with this email already exists.' },
      });
    }
    return next(error);
  }
}

function validateLoginInput(body) {
  const errors = {};
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  const loginAs = body?.loginAs === 'admin' || body?.role === 'admin' ? 'admin' : 'user';

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    email,
    password,
    loginAs,
  };
}

/**
 * POST /api/auth/login
 * Authenticates an existing user by email & password and returns a JWT + user profile.
 * When `loginAs === 'admin'`, verifies that the account has the `admin` role.
 */
export async function login(req, res, next) {
  try {
    const { isValid, errors, email, password, loginAs } = validateLoginInput(req.body);
    if (!isValid) {
      const firstError = Object.values(errors)[0] || 'Invalid login credentials.';
      return res.status(400).json({ message: firstError, errors });
    }

    const user = await User.findOne({ email });
    if (!user || !user.passwordHash) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isPasswordValid = await verifyPassword(password, user.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (loginAs === 'admin' && user.role !== 'admin') {
      return res.status(403).json({
        message: 'Access denied. Admin privileges are required to sign in here.',
        errors: { email: 'This account does not have admin privileges.' },
      });
    }

    const token = signToken({
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    return res.status(200).json({
      message:
        user.role === 'admin'
          ? 'Signed in as admin successfully.'
          : 'Signed in successfully.',
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/auth/me
 * Returns the currently authenticated user's profile from the verified JWT.
 */
export function me(req, res) {
  return res.status(200).json({
    user: sanitizeUser(req.user),
  });
}

/**
 * POST /api/auth/logout
 * Revokes the current Bearer JWT so it can no longer be used for authenticated requests.
 */
export async function logout(req, res, next) {
  try {
    const token = req.authToken;
    if (!token) {
      return res.status(401).json({ message: 'Authentication token is required.' });
    }

    const tokenHash = hashToken(token);
    const expSeconds = typeof req.auth?.exp === 'number' ? req.auth.exp : null;
    const expiresAt = expSeconds
      ? new Date(expSeconds * 1000)
      : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await RevokedToken.updateOne(
      { tokenHash },
      { $setOnInsert: { tokenHash, expiresAt } },
      { upsert: true }
    );

    return res.status(200).json({
      message: 'Signed out successfully.',
    });
  } catch (error) {
    return next(error);
  }
}

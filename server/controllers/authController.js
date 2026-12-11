import { User } from '../../database/models/index.js';
import { computeInitials, hashPassword, signToken } from '../utils/auth.js';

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

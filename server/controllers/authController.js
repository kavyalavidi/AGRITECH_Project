import User, { formatSafeUser } from '../models/User.js';
import { generateToken } from '../utils/generateToken.js';
import { PUBLIC_REGISTRATION_ROLES } from '../utils/roles.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_STRENGTH_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

/**
 * Validates registration fields and returns an error message or null if valid.
 */
function validateRegistrationInput({ name, email, phone, password, role }) {
  if (!name || !email || !phone || !password || !role) {
    return {
      status: 400,
      message: 'Name, email, phone, password, and role are all required.',
    };
  }

  const trimmedName = String(name).trim();
  if (trimmedName.length < 2 || trimmedName.length > 80) {
    return {
      status: 400,
      message: 'Name must be between 2 and 80 characters.',
    };
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  if (!EMAIL_REGEX.test(normalizedEmail)) {
    return {
      status: 400,
      message: 'Please enter a valid email address.',
    };
  }

  const digitsOnlyPhone = String(phone).replace(/[\s\-()+]/g, '');
  if (!/^\d{10,15}$/.test(digitsOnlyPhone)) {
    return {
      status: 400,
      message: 'Phone number must contain 10 to 15 digits.',
    };
  }

  if (!PASSWORD_STRENGTH_REGEX.test(String(password))) {
    return {
      status: 400,
      message:
        'Password must be at least 8 characters and include uppercase, lowercase, and a number.',
    };
  }

  const normalizedRole = String(role).trim().toLowerCase();
  if (normalizedRole === 'admin') {
    return {
      status: 403,
      message:
        'Administrator accounts cannot be created through public registration.',
    };
  }

  if (!PUBLIC_REGISTRATION_ROLES.includes(normalizedRole)) {
    return {
      status: 400,
      message: 'Selected role is not valid for registration.',
    };
  }

  return null;
}

/**
 * POST /api/auth/register
 * Registers a new non-administrator user and returns a JWT.
 */
export async function registerUser(req, res) {
  try {
    const { name, email, phone, password, role } = req.body;

    const validationError = validateRegistrationInput({
      name,
      email,
      phone,
      password,
      role,
    });
    if (validationError) {
      return res.status(validationError.status).json({
        success: false,
        message: validationError.message,
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      phone: String(phone).trim(),
      password: String(password),
      role: String(role).trim().toLowerCase(),
    });

    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      message: 'Registration successful.',
      token,
      user: formatSafeUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Server error during registration.',
    });
  }
}

/**
 * POST /api/auth/login
 * Authenticates a user by email and password and returns a JWT.
 */
export async function loginUser(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select(
      '+password'
    );

    if (!user || !(await user.matchPassword(String(password)))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account is deactivated. Please contact administrator.',
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: formatSafeUser(user),
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error during login.',
    });
  }
}

/**
 * GET /api/auth/me
 * Returns the currently authenticated user's safe profile.
 */
export async function getCurrentUser(req, res) {
  return res.status(200).json({
    success: true,
    user: formatSafeUser(req.user),
  });
}

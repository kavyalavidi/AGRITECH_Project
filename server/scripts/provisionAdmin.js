import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User, { formatSafeUser } from '../models/User.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_STRENGTH_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

function validateAdminEnv() {
  const name = String(process.env.ADMIN_NAME || '').trim();
  const email = String(process.env.ADMIN_EMAIL || '')
    .trim()
    .toLowerCase();
  const phone = String(process.env.ADMIN_PHONE || '').trim();
  const password = String(process.env.ADMIN_PASSWORD || '');

  if (!name || !email || !phone || !password) {
    throw new Error(
      'Missing required environment variables: ADMIN_NAME, ADMIN_EMAIL, ADMIN_PHONE, and ADMIN_PASSWORD must all be set.'
    );
  }

  if (name.length < 2 || name.length > 80) {
    throw new Error('ADMIN_NAME must be between 2 and 80 characters.');
  }

  if (!EMAIL_REGEX.test(email)) {
    throw new Error('ADMIN_EMAIL must be a valid email address.');
  }

  const digitsOnlyPhone = phone.replace(/[\s\-()+]/g, '');
  if (!/^\d{10,15}$/.test(digitsOnlyPhone)) {
    throw new Error('ADMIN_PHONE must contain 10 to 15 digits.');
  }

  if (!PASSWORD_STRENGTH_REGEX.test(password)) {
    throw new Error(
      'ADMIN_PASSWORD must be at least 8 characters and include uppercase, lowercase, and a number.'
    );
  }

  return { name, email, phone, password };
}

async function provisionAdmin() {
  let exitCode = 0;

  try {
    const { name, email, phone, password } = validateAdminEnv();

    const connected = await connectDB();
    if (!connected) {
      exitCode = 1;
      return;
    }

    const existingByEmail = await User.findOne({ email }).select('_id role email');
    if (existingByEmail) {
      console.log(
        `Skipped: an account with email "${existingByEmail.email}" already exists (role: ${existingByEmail.role}). No records were modified.`
      );
      return;
    }

    const existingAdmin = await User.findOne({ role: 'admin' }).select('_id email');
    if (existingAdmin) {
      console.log(
        `Skipped: an administrator account already exists (${existingAdmin.email}). Only one administrator account is allowed.`
      );
      return;
    }

    // Uses User.create so the existing User schema validation and bcryptjs pre-save hook run automatically.
    const admin = await User.create({
      name,
      email,
      phone,
      password,
      role: 'admin',
      isActive: true,
    });

    const safeAdmin = formatSafeUser(admin);
    console.log('Administrator account provisioned successfully:');
    console.log({
      id: safeAdmin.id,
      name: safeAdmin.name,
      email: safeAdmin.email,
      phone: safeAdmin.phone,
      role: safeAdmin.role,
      isActive: safeAdmin.isActive,
      createdAt: safeAdmin.createdAt,
    });
  } catch (error) {
    console.error(`Admin provisioning failed: ${error.message}`);
    exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    process.exit(exitCode);
  }
}

provisionAdmin();

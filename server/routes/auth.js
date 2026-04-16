import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { body, validationResult } from 'express-validator';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { generateOTP } from '../utils/generateOTP.js';
import { sendVerificationOTP } from '../utils/sendEmail.js';

const router = express.Router();

const OTP_TTL_MS = 10 * 60 * 1000;
const MAX_OTP_RESENDS = 5;

const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'fallback-secret',
    { expiresIn: '30d' }
  );
};

// POST /api/auth/register
router.post('/register', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
    }
    const { name, email, password } = req.body;
    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const otpPlain = generateOTP();
    const otpHash = await bcrypt.hash(otpPlain, 10);
    const otpExpires = new Date(Date.now() + OTP_TTL_MS);

    const user = await User.create({
      name,
      email,
      password,
      isVerified: false,
      otpHash,
      otpExpires,
      otpResendCount: 0
    });

    try {
      await sendVerificationOTP(email, otpPlain);
    } catch (emailErr) {
      console.error('[auth] Failed to send OTP email:', emailErr.message);
      await User.findByIdAndDelete(user._id);
      return res.status(500).json({ message: 'Could not send verification email. Check server email configuration.' });
    }

    res.status(201).json({
      message: 'OTP sent to your email',
      email: user.email,
      expiresAt: otpExpires.toISOString()
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/auth/verify-otp
router.post('/verify-otp', [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('otp').trim().isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }
    const { email, otp } = req.body;
    const user = await User.findOne({ email }).select('+otpHash');
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or OTP' });
    }
    if (user.isVerified) {
      return res.status(400).json({ message: 'Email is already verified' });
    }
    if (!user.otpHash || !user.otpExpires) {
      return res.status(400).json({ message: 'No OTP pending. Request a new code.' });
    }
    if (user.otpExpires < new Date()) {
      return res.status(400).json({ message: 'OTP has expired. Please resend a new code.' });
    }
    const match = await bcrypt.compare(otp.trim(), user.otpHash);
    if (!match) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    await User.findByIdAndUpdate(user._id, {
      $set: { isVerified: true, otpResendCount: 0 },
      $unset: { otpHash: 1, otpExpires: 1 }
    });

    const token = generateToken(user._id);
    res.json({
      message: 'Email verified successfully',
      _id: user._id,
      name: user.name,
      email: user.email,
      token
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/auth/resend-otp
router.post('/resend-otp', [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }
    const { email } = req.body;
    const user = await User.findOne({ email }).select('+otpHash');
    if (!user) {
      return res.status(400).json({ message: 'No account found with this email' });
    }
    if (user.isVerified) {
      return res.status(400).json({ message: 'Email is already verified' });
    }
    if (user.otpResendCount >= MAX_OTP_RESENDS) {
      return res.status(429).json({ message: 'Too many resend attempts. Please try again later or contact support.' });
    }

    const otpPlain = generateOTP();
    const otpHash = await bcrypt.hash(otpPlain, 10);
    const otpExpires = new Date(Date.now() + OTP_TTL_MS);

    user.otpHash = otpHash;
    user.otpExpires = otpExpires;
    user.otpResendCount = (user.otpResendCount || 0) + 1;
    await user.save();

    try {
      await sendVerificationOTP(email, otpPlain);
    } catch (emailErr) {
      console.error('[auth] Resend OTP email failed:', emailErr.message);
      return res.status(500).json({ message: 'Could not send email. Try again later.' });
    }

    res.json({
      message: 'OTP sent to your email',
      email: user.email,
      expiresAt: otpExpires.toISOString()
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/auth/login
router.post('/login', [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (user.isVerified === false) {
      return res.status(403).json({
        message: 'Please verify your email before logging in',
        code: 'EMAIL_NOT_VERIFIED',
        email: user.email
      });
    }
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  res.json(req.user);
});

export default router;

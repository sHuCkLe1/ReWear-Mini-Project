import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6,
    select: false
  },
  points: {
    type: Number,
    default: 20
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  /** bcrypt hash of 6-digit OTP (not stored in plain text) */
  otpHash: {
    type: String,
    select: false,
    default: null
  },
  otpExpires: {
    type: Date,
    default: null
  },
  /** Resend counter for current OTP window (reset when new OTP issued) */
  otpResendCount: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model('User', userSchema);

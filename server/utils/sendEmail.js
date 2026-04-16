import nodemailer from 'nodemailer';

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  if (!user || !pass) {
    return null;
  }
  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user,
      pass
    }
  });
  return transporter;
}

/**
 * Send OTP verification email via Gmail SMTP.
 * If EMAIL_USER/EMAIL_PASS are missing, logs to console (dev fallback).
 */
export async function sendVerificationOTP(email, otpPlain) {
  const subject = 'Verify your ReWear account';
  const text = `Your OTP is: ${otpPlain}\n\nThis code is valid for 10 minutes.\n\nIf you didn't create a ReWear account, you can ignore this email.`;
  const html = `
    <div style="font-family: sans-serif; max-width: 480px;">
      <h2 style="color: #16a34a;">Verify your ReWear account</h2>
      <p>Your one-time code is:</p>
      <p style="font-size: 28px; font-weight: bold; letter-spacing: 4px; color: #15803d;">${otpPlain}</p>
      <p style="color: #666;">Valid for <strong>10 minutes</strong>.</p>
      <p style="color: #999; font-size: 12px;">If you didn't sign up for ReWear, you can ignore this email.</p>
    </div>
  `;

  const transport = getTransporter();
  if (!transport) {
    console.warn('[email] EMAIL_USER / EMAIL_PASS not set — OTP (dev only):', otpPlain, '→', email);
    return { sent: false, dev: true };
  }

  await transport.sendMail({
    from: `"ReWear" <${process.env.EMAIL_USER}>`,
    to: email,
    subject,
    text,
    html
  });
  return { sent: true };
}

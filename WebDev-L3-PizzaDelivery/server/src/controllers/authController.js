import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { signToken } from '../utils/generateToken.js';
import { createToken, hashToken } from '../utils/tokens.js';
import { sendEmail } from '../utils/sendEmail.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HOUR = 60 * 60 * 1000;
const PASSWORD_MESSAGE = 'Password must be at least 8 characters and include a number';

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isVerified: user.isVerified,
});

const isValidPassword = (password) =>
  typeof password === 'string' && password.length >= 8 && /\d/.test(password);

const sendVerificationEmail = async (user) => {
  const { token, hash } = createToken();
  user.verifyTokenHash = hash;
  user.verifyTokenExpires = new Date(Date.now() + 24 * HOUR);
  await user.save();

  const link = `${process.env.CLIENT_URL}/verify-email/${token}`;
  await sendEmail({
    to: user.email,
    subject: 'Verify your email',
    text: `Welcome! Verify your email by opening this link (valid for 24 hours): ${link}`,
    html: `<p>Welcome!</p><p>Verify your email by clicking <a href="${link}">this link</a>. It is valid for 24 hours.</p>`,
  });
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const allText = [name, email, password].every(
      (value) => typeof value === 'string' && value.trim()
    );
    if (!allText) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }
    if (!isValidPassword(password)) {
      return res.status(400).json({ message: PASSWORD_MESSAGE });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash });

    try {
      await sendVerificationEmail(user);
    } catch (emailError) {
      console.error('Verification email failed:', emailError.message);
    }

    res.status(201).json({
      message: 'Account created. Please check your email to verify your account.',
      user: publicUser(user),
    });
  } catch (error) {
    next(error);
  }
};

export const resendVerification = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (typeof email !== 'string') {
      return res.status(400).json({ message: 'Email is required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (user && !user.isVerified) {
      await sendVerificationEmail(user);
    }

    res.json({ message: 'If that account exists and is not verified, a new email has been sent.' });
  } catch (error) {
    next(error);
  }
};

export const verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.body;
    if (typeof token !== 'string') {
      return res.status(400).json({ message: 'Verification token is required' });
    }

    const user = await User.findOne({
      verifyTokenHash: hashToken(token),
      verifyTokenExpires: { $gt: new Date() },
    });
    if (!user) {
      return res.status(400).json({ message: 'This verification link is invalid or has expired' });
    }

    user.isVerified = true;
    user.verifyTokenHash = undefined;
    user.verifyTokenExpires = undefined;
    await user.save();

    res.json({ message: 'Email verified. You can now log in.' });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
    const passwordOk = user ? await bcrypt.compare(password, user.passwordHash) : false;

    if (!passwordOk || user.role !== 'user') {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (!user.isVerified) {
      return res.status(403).json({ message: 'Please verify your email before logging in' });
    }

    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (error) {
    next(error);
  }
};

export const adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
    const passwordOk = user ? await bcrypt.compare(password, user.passwordHash) : false;

    if (!passwordOk || user.role !== 'admin') {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (typeof email !== 'string') {
      return res.status(400).json({ message: 'Email is required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (user) {
      const { token, hash } = createToken();
      user.resetTokenHash = hash;
      user.resetTokenExpires = new Date(Date.now() + HOUR);
      await user.save();

      const link = `${process.env.CLIENT_URL}/reset-password/${token}`;
      try {
        await sendEmail({
          to: user.email,
          subject: 'Reset your password',
          text: `Reset your password using this link (valid for 1 hour): ${link}`,
          html: `<p>Reset your password by clicking <a href="${link}">this link</a>. It is valid for 1 hour. If you did not ask for this, ignore this email.</p>`,
        });
      } catch (emailError) {
        console.error('Reset email failed:', emailError.message);
      }
    }

    res.json({ message: 'If that email is registered, a reset link has been sent.' });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    if (typeof token !== 'string') {
      return res.status(400).json({ message: 'Reset token is required' });
    }
    if (!isValidPassword(password)) {
      return res.status(400).json({ message: PASSWORD_MESSAGE });
    }

    const user = await User.findOne({
      resetTokenHash: hashToken(token),
      resetTokenExpires: { $gt: new Date() },
    });
    if (!user) {
      return res.status(400).json({ message: 'This reset link is invalid or has expired' });
    }

    user.passwordHash = await bcrypt.hash(password, 10);
    user.resetTokenHash = undefined;
    user.resetTokenExpires = undefined;
    await user.save();

    res.json({ message: 'Password updated. You can now log in.' });
  } catch (error) {
    next(error);
  }
};

export const getMe = (req, res) => {
  res.json({ user: publicUser(req.user) });
};
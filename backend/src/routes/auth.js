const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const User = require('../models/User');

const router = express.Router();
// Helpers for tokens
const ACCESS_TOKEN_EXPIRES = '15m'; // access token lifetime
const REFRESH_TOKEN_EXPIRES_SECONDS = 60 * 60 * 24 * 30; // 30 days in seconds

function createAccessToken(user) {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRES });
}

function createRefreshToken() {
  // random token (could be JWT but easier to store random string)
  return require('crypto').randomBytes(64).toString('hex');
}


// Multer setup (uploads to ./uploads)
const upload = multer({ dest: path.join(__dirname, '..', '..', process.env.UPLOAD_DIR || 'uploads') });

// Register
router.post('/register', upload.single('avatar'), async (req, res) => {
  const { username, emailOrPhone, password, displayName } = req.body;
  if (!req.file) return res.status(400).json({ error: 'Avatar required' });
  const avatarUrl = `/uploads/${req.file.filename}`;
  const existing = await User.findOne({ $or: [{ username }, { emailOrPhone }] });
  if (existing) return res.status(400).json({ error: 'username or email/phone exists' });
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);
  const user = new User({ username, emailOrPhone, passwordHash, displayName, avatarUrl });
  await user.save();
  const accessToken = createAccessToken(user);
  const refreshToken = createRefreshToken();
  user.refreshTokens = user.refreshTokens || [];
  user.refreshTokens.push({ token: refreshToken, createdAt: new Date() });
  await user.save();
  // set httpOnly cookie for refresh token
  res.cookie('refreshToken', refreshToken, { httpOnly: true, sameSite: 'lax', maxAge: REFRESH_TOKEN_EXPIRES_SECONDS * 1000 });
  res.json({ accessToken, user: { id: user._id, username: user.username, avatarUrl: user.avatarUrl } });
});

// Login
router.post('/login', async (req, res) => {
  const { emailOrPhone, password } = req.body;
  const user = await User.findOne({ emailOrPhone });
  if (!user) return res.status(400).json({ error: 'invalid credentials' });
  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) return res.status(400).json({ error: 'invalid credentials' });
  const accessToken = createAccessToken(user);
  const refreshToken = createRefreshToken();
  user.refreshTokens = user.refreshTokens || [];
  user.refreshTokens.push({ token: refreshToken, createdAt: new Date() });
  await user.save();
  // set httpOnly cookie for refresh token
  res.cookie('refreshToken', refreshToken, { httpOnly: true, sameSite: 'lax', maxAge: REFRESH_TOKEN_EXPIRES_SECONDS * 1000 });
  res.json({ accessToken, user: { id: user._id, username: user.username, avatarUrl: user.avatarUrl } });
});

module.exports = router;


// Refresh endpoint - uses refresh token cookie to issue a new access token
router.post('/refresh', async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) return res.status(401).json({ error: 'No refresh token' });
  const user = await User.findOne({ 'refreshTokens.token': token });
  if (!user) return res.status(401).json({ error: 'Invalid refresh token' });
  // Optionally check expiry - here we trust stored token
  const accessToken = createAccessToken(user);
  res.json({ accessToken, user: { id: user._id, username: user.username, avatarUrl: user.avatarUrl } });
});

// Logout - clear refresh token cookie and remove token from DB
router.post('/logout', async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (token) {
    await User.updateOne({ 'refreshTokens.token': token }, { $pull: { refreshTokens: { token } } });
  }
  res.clearCookie('refreshToken');
  res.json({ ok: true });
});

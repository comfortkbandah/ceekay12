const express = require('express');
const User = require('../models/User');
const router = express.Router();
const auth = require('../middleware/auth');

// GET /api/users?search=term  (requires auth)
router.get('/', auth, async (req, res) => {
  const q = req.query.search || '';
  // simple username search (case-insensitive)
  const users = await User.find({ username: new RegExp(q, 'i') }).limit(20).select('_id username avatarUrl displayName');
  res.json(users);
});

module.exports = router;

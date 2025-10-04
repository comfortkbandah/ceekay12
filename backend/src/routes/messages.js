const express = require('express');
const auth = require('../middleware/auth');
const PrivateMessage = require('../models/PrivateMessage');
const router = express.Router();

// Get private messages between logged-in user and :userId
router.get('/private/:userId', auth, async (req, res) => {
  const otherId = req.params.userId;
  const me = req.user._id;
  const msgs = await PrivateMessage.find({ $or: [ { from: me, to: otherId }, { from: otherId, to: me } ] })
    .sort({ createdAt: 1 })
    .populate('from', 'username avatarUrl')
    .populate('to', 'username avatarUrl');
  res.json(msgs);
});

module.exports = router;

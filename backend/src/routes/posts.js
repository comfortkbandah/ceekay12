const express = require('express');
const Post = require('../models/Post');
const auth = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

const router = express.Router();
const upload = multer({ dest: path.join(__dirname, '..', '..', process.env.UPLOAD_DIR || 'uploads') });

router.post('/', auth, upload.single('image'), async (req, res) => {
  const post = new Post({ author: req.user._id, text: req.body.text || '', imageUrl: req.file ? `/uploads/${req.file.filename}` : undefined });
  await post.save();
  await post.populate('author', 'username avatarUrl');
  res.json(post);
});

router.get('/', async (req, res) => {
  const posts = await Post.find().sort({ createdAt: -1 }).populate('author', 'username avatarUrl');
  res.json(posts);
});

module.exports = router;

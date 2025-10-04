const express = require('express');
const path = require('path');
const router = express.Router();

router.use('/uploads', express.static(path.join(__dirname, '..', '..', process.env.UPLOAD_DIR || 'uploads')));

module.exports = router;

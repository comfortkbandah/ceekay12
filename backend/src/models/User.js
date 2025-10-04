const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  emailOrPhone: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  displayName: { type: String },
  avatarUrl: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  refreshTokens: [{ token: String, createdAt: Date }]
});

module.exports = mongoose.model('User', UserSchema);
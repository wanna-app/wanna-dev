const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  users: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  activity: { type: mongoose.Schema.Types.ObjectId, ref: 'Activity' },
  like: { type: mongoose.Schema.Types.ObjectId, ref: 'Like' },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Match', matchSchema);

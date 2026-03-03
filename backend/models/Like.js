const mongoose = require('mongoose');

const likeSchema = new mongoose.Schema({
  liker: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  activity: { type: mongoose.Schema.Types.ObjectId, ref: 'Activity', required: true },
  activityCreator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  // 'pending' = liker swiped right, waiting for creator's response
  // 'accepted' = creator accepted → match created
  // 'rejected' = creator declined OR liker swiped left
  status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
  createdAt: { type: Date, default: Date.now },
});

// A user can only interact with each activity once
likeSchema.index({ liker: 1, activity: 1 }, { unique: true });

module.exports = mongoose.model('Like', likeSchema);

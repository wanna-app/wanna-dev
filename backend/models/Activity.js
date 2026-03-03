const mongoose = require('mongoose');

const CATEGORIES = [
  'Food & Dining',
  'Music & Concerts',
  'Outdoors & Adventure',
  'Arts & Culture',
  'Gaming & Tech',
  'Fitness & Sports',
  'Books & Learning',
  'Bars & Nightlife',
  'Travel',
  'Movies & Shows',
  'Other',
];

const activitySchema = new mongoose.Schema({
  creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  category: { type: String, required: true, enum: CATEGORIES },
  description: { type: String, maxlength: 500, default: '' },
  date: { type: Date },
  location: { type: String, trim: true },
  imageUrl: { type: String, default: '' },
  status: { type: String, enum: ['active', 'matched', 'expired'], default: 'active' },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Activity', activitySchema);
module.exports.CATEGORIES = CATEGORIES;

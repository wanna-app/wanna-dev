const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  age: { type: Number, required: true, min: 18, max: 100 },
  bio: { type: String, maxlength: 500, default: '' },
  photos: [{ type: String }],
  interests: [{ type: String }],
  location: {
    city: { type: String, default: '' },
    state: { type: String, default: '' },
  },
  career: { type: String, default: '' },
  university: { type: String, default: '' },
  drinkingPreference: { type: String, enum: ['', 'Never', 'Rarely', 'Sometimes', 'Often'], default: '' },
  marijuanaPreference: { type: String, enum: ['', 'Never', 'Rarely', 'Sometimes', 'Often'], default: '' },
  starSign: { type: String, default: '' },
  preferences: {
    ageMin: { type: Number, default: 18 },
    ageMax: { type: Number, default: 60 },
    maxDistance: { type: Number, default: 50 },
    genders: [{ type: String }],
  },
  createdAt: { type: Date, default: Date.now },
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = async function (password) {
  return bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('User', userSchema);

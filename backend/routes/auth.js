const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'wannasecret2024', { expiresIn: '30d' });

const userResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  age: user.age,
  bio: user.bio,
  photos: user.photos,
  interests: user.interests,
  location: user.location,
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, age, bio, interests, location, photos } = req.body;

    if (!name || !email || !password || !age) {
      return res.status(400).json({ message: 'Name, email, password, and age are required' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    const user = new User({ name, email, password, age, bio, interests, location, photos });
    await user.save();

    const token = signToken(user._id);
    res.status(201).json({ token, user: userResponse(user) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const token = signToken(user._id);
    res.json({ token, user: userResponse(user) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;

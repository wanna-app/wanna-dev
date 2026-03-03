const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Match = require('../models/Match');
const Message = require('../models/Message');

// GET /api/matches — get all matches for current user
router.get('/', auth, async (req, res) => {
  try {
    const matches = await Match.find({ users: req.user._id })
      .populate('users', 'name age photos bio interests location')
      .populate('activity', 'title category date location imageUrl')
      .sort({ createdAt: -1 });
    res.json(matches);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/matches/:id/messages — get messages for a match
router.get('/:id/messages', auth, async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ message: 'Match not found' });

    const isParticipant = match.users.some((u) => u.toString() === req.user._id.toString());
    if (!isParticipant) return res.status(403).json({ message: 'Not authorized' });

    const messages = await Message.find({ match: req.params.id })
      .populate('sender', 'name photos')
      .sort({ createdAt: 1 });

    // Mark messages as read
    await Message.updateMany(
      { match: req.params.id, sender: { $ne: req.user._id }, read: false },
      { read: true }
    );

    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/matches/:id/messages — send a message
router.post('/:id/messages', auth, async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ message: 'Match not found' });

    const isParticipant = match.users.some((u) => u.toString() === req.user._id.toString());
    if (!isParticipant) return res.status(403).json({ message: 'Not authorized' });

    if (!req.body.text || !req.body.text.trim()) {
      return res.status(400).json({ message: 'Message text is required' });
    }

    const message = new Message({
      match: req.params.id,
      sender: req.user._id,
      text: req.body.text.trim(),
    });
    await message.save();
    await message.populate('sender', 'name photos');

    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;

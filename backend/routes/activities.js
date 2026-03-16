const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Activity = require('../models/Activity');
const Like = require('../models/Like');
const Match = require('../models/Match');

// GET /api/activities/feed — discover feed (excludes liked activities only, not passed)
router.get('/feed', auth, async (req, res) => {
  try {
    const likedActivityIds = await Like.find({
      liker: req.user._id,
      status: { $in: ['pending', 'accepted'] },
    }).distinct('activity');
    const myActivityIds = await Activity.find({ creator: req.user._id }).distinct('_id');
    const excludeIds = [...likedActivityIds.map(String), ...myActivityIds.map(String)];

    const activities = await Activity.find({
      _id: { $nin: excludeIds },
      status: 'active',
      creator: { $ne: req.user._id },
    })
      .populate('creator', 'name age photos bio interests location')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(activities);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/activities/trending — popular activities by like count
router.get('/trending', auth, async (req, res) => {
  try {
    const activities = await Activity.find({
      status: 'active',
    })
      .populate('creator', 'name age photos bio interests location')
      .sort({ createdAt: -1 })
      .limit(50);

    const withCounts = await Promise.all(
      activities.map(async (a) => {
        const likeCount = await Like.countDocuments({ activity: a._id, status: 'pending' });
        return { ...a.toObject(), likeCount };
      })
    );
    withCounts.sort((a, b) => b.likeCount - a.likeCount);

    res.json(withCounts);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/activities/mine — current user's activities
router.get('/mine', auth, async (req, res) => {
  try {
    const activities = await Activity.find({ creator: req.user._id }).sort({ createdAt: -1 });
    res.json(activities);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/activities/my-likes — pending likes on current user's activities
router.get('/my-likes', auth, async (req, res) => {
  try {
    const myActivityIds = await Activity.find({ creator: req.user._id }).distinct('_id');
    const likes = await Like.find({
      activity: { $in: myActivityIds },
      status: 'pending',
    })
      .populate('liker', 'name age photos bio interests location')
      .populate('activity', 'title category date location imageUrl');
    res.json(likes);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/activities — create a new activity
router.post('/', auth, async (req, res) => {
  try {
    const { title, category, description, date, location, imageUrl } = req.body;

    if (!title || !category) {
      return res.status(400).json({ message: 'Title and category are required' });
    }

    const activity = new Activity({
      creator: req.user._id,
      title,
      category,
      description,
      date,
      location,
      imageUrl,
    });
    await activity.save();
    await activity.populate('creator', 'name age photos bio interests location');

    res.status(201).json(activity);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST /api/activities/:id/like — swipe right
router.post('/:id/like', auth, async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);
    if (!activity) return res.status(404).json({ message: 'Activity not found' });

    if (activity.creator.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot like your own activity' });
    }

    const existing = await Like.findOne({ liker: req.user._id, activity: activity._id });
    if (existing) {
      return res.status(400).json({ message: 'Already interacted with this activity' });
    }

    const like = new Like({
      liker: req.user._id,
      activity: activity._id,
      activityCreator: activity.creator,
      status: 'pending',
    });
    await like.save();

    res.json({ message: 'Activity liked!', like });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST /api/activities/:id/pass — swipe left
router.post('/:id/pass', auth, async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);
    if (!activity) return res.status(404).json({ message: 'Activity not found' });

    const existing = await Like.findOne({ liker: req.user._id, activity: activity._id });
    if (!existing) {
      await Like.create({
        liker: req.user._id,
        activity: activity._id,
        activityCreator: activity.creator,
        status: 'rejected',
      });
    }

    res.json({ message: 'Passed on activity' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST /api/activities/:id/likes/:likeId/accept — creator accepts a like → creates match
router.post('/:id/likes/:likeId/accept', auth, async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);
    if (!activity) return res.status(404).json({ message: 'Activity not found' });

    if (activity.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const like = await Like.findById(req.params.likeId);
    if (!like) return res.status(404).json({ message: 'Like not found' });

    like.status = 'accepted';
    await like.save();

    const match = new Match({
      users: [req.user._id, like.liker],
      activity: activity._id,
      like: like._id,
    });
    await match.save();

    activity.status = 'matched';
    await activity.save();

    await match.populate([
      { path: 'users', select: 'name age photos bio interests' },
      { path: 'activity', select: 'title category date location imageUrl' },
    ]);

    res.json({ message: 'It\'s a match!', match });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST /api/activities/:id/likes/:likeId/decline — creator declines a like
router.post('/:id/likes/:likeId/decline', auth, async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);
    if (!activity) return res.status(404).json({ message: 'Activity not found' });

    if (activity.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const like = await Like.findById(req.params.likeId);
    if (!like) return res.status(404).json({ message: 'Like not found' });

    like.status = 'rejected';
    await like.save();

    res.json({ message: 'Declined' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/activities/:id — edit own activity
router.put('/:id', auth, async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);
    if (!activity) return res.status(404).json({ message: 'Activity not found' });

    if (activity.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { title, category, description, date, location } = req.body;
    activity.title = title || activity.title;
    activity.category = category || activity.category;
    activity.description = description !== undefined ? description : activity.description;
    activity.date = date !== undefined ? date : activity.date;
    activity.location = location !== undefined ? location : activity.location;
    await activity.save();

    res.json(activity);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// DELETE /api/activities/:id — delete own activity
router.delete('/:id', auth, async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);
    if (!activity) return res.status(404).json({ message: 'Activity not found' });

    if (activity.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await activity.deleteOne();
    res.json({ message: 'Activity deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

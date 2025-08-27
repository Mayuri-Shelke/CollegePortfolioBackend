const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const auth = require('../middleware/auth');
const User = require('../models/User');
const Post = require('../models/Post');
const { pointsForCategory, badgeForPoints } = require('../utils/pointsAndBadges');

const uploadDir = process.env.UPLOAD_DIR || 'uploads';
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.round(Math.random()*1e9)}${ext}`);
  }
});
const upload = multer({ storage });

// create a post
router.post('/', auth, upload.array('attachments', 5), async (req, res) => {
  try {
    if (!req.user.isApproved) return res.status(403).json({ message: 'Profile not approved by admin yet' });
    const { title, content, category, meta } = req.body;
    if (!category) return res.status(400).json({ message: 'Category is required' });

    const pts = pointsForCategory(category);
    const attachments = (req.files || []).map(f => `/${uploadDir}/${f.filename}`);

    const post = new Post({
      user: req.user._id,
      title, content,
      category,
      meta: meta ? JSON.parse(meta) : {},
      attachments,
      points: pts
    });
    await post.save();

    // update user's points and badge
    const user = await User.findById(req.user._id);
    user.points = (user.points || 0) + pts;
    user.badge = badgeForPoints(user.points);
    await user.save();

    return res.status(201).json({ post });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// get posts (public) with optional filter
router.get('/', async (req, res) => {
  try {
    const { userId, category } = req.query;
    const q = {};
    if (userId) q.user = userId;
    if (category) q.category = category;
    const posts = await Post.find(q).populate('user', 'name department badge').sort({ createdAt: -1 });
    res.json({ posts });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
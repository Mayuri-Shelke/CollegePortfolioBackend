const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/admin');
const User = require('../models/User');

// get pending approvals
router.get('/pending', auth, adminOnly, async (req, res) => {
  const pending = await User.find({ isApproved: false, role: 'student' }).select('-password');
  res.json({ pending });
});

// approve user
router.post('/approve/:id', auth, adminOnly, async (req, res) => {
  const id = req.params.id;
  const user = await User.findById(id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  user.isApproved = true;
  await user.save();
  res.json({ message: 'User approved', user });
});

// revoke approval
router.post('/revoke/:id', auth, adminOnly, async (req, res) => {
  const id = req.params.id;
  const user = await User.findById(id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  user.isApproved = false;
  await user.save();
  res.json({ message: 'User approval revoked', user });
});

// get top performers overall or by department
router.get('/top-performers', auth, adminOnly, async (req, res) => {
  try {
    const { department, limit } = req.query;
    const q = { role: 'student', isApproved: true };
    if (department) q.department = department;
    const lim = parseInt(limit) || 10;
    const users = await User.find(q).select('-password').sort({ points: -1 }).limit(lim);
    res.json({ users });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
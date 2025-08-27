const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const auth = require('../middleware/auth');
const User = require('../models/User');

// multer config
const uploadDir = process.env.UPLOAD_DIR || 'uploads';
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.round(Math.random()*1e9)}${ext}`);
  }
});
const upload = multer({ storage });

// update profile (including profile image)
router.put('/me', auth, upload.single('profileImage'), async (req, res) => {
  try {
    const updates = {};
    const allowed = ['name','department','degree','batch','rollNo','shortDesc'];
    allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    if (req.file) updates.profileImage = `/${uploadDir}/${req.file.filename}`;

    // education can be sent as JSON string or object array
    if (req.body.education) {
      try {
        updates.education = typeof req.body.education === 'string' ? JSON.parse(req.body.education) : req.body.education;
      } catch (e) {
        return res.status(400).json({ message: 'Invalid education format' });
      }
    }

    const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { new: true });
    return res.json({ user });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// get own profile
router.get('/me', auth, async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  res.json({ user });
});

module.exports = router;
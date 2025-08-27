require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/college_portfolio';
mongoose.connect(MONGO_URI).then(async () => {
  const email = 'admin@college.edu';
  const exists = await User.findOne({ email });
  if (exists) {
    console.log('Admin already exists');
    process.exit(0);
  }
  const hashed = await bcrypt.hash('adminpassword', 10);
  const admin = new User({
    name: 'Admin',
    email,
    password: hashed,
    role: 'admin',
    isApproved: true
  });
  await admin.save();
  console.log('Admin created', admin.email);
  process.exit(0);
}).catch(err => {
  console.error(err);
  process.exit(1);
});
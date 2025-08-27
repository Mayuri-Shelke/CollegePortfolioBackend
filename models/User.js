const mongoose = require('mongoose');

const EducationSchema = new mongoose.Schema({
  level: { type: String }, // "10th", "12th", "College"
  institution: { type: String },
  year: { type: String },
  cgpa: { type: String }
}, { _id: false });

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  department: { type: String },
  degree: { type: String },
  batch: { type: String }, // e.g., "2023-2027"
  rollNo: { type: String },
  profileImage: { type: String },
  shortDesc: { type: String },
  education: [EducationSchema],
  role: { type: String, enum: ['student','admin'], default: 'student' },
  isApproved: { type: Boolean, default: false }, // admin approves
  points: { type: Number, default: 0 },
  badge: { type: String, enum: ['None','Bronze','Silver','Gold'], default: 'None' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.User || mongoose.model('User', UserSchema);

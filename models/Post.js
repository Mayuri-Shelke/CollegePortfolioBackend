const mongoose = require('mongoose');

const PostSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String },
  content: { type: String },
  category: { type: String, enum: ['technical','non-technical','extracurricular','certification','curriculum'], required: true },
  // optional extra metadata
  meta: { type: Object, default: {} },
  attachments: [{ type: String }],
  points: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Post', PostSchema);
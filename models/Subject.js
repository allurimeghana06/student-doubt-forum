const mongoose = require('mongoose');
const subjectSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Subject name is required'], trim: true, unique: true },
  isDefault: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Subject', subjectSchema);

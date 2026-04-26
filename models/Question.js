const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  text: { type: String, required: true, trim: true },
  createdAt: { type: Date, default: Date.now }
});

const questionSchema = new mongoose.Schema({
  subject: {
    type: String,
    required: true,
    trim: true,
    enum: ['Math', 'Science', 'English', 'History', 'Computer Science', 'Other']
  },
  question: { type: String, required: true, trim: true },
  answers: [answerSchema],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Question', questionSchema);

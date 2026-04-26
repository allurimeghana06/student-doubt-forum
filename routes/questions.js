const express = require('express');
const router = express.Router();
const Question = require('../models/Question');

// GET all questions (with optional subject filter)
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.subject && req.query.subject !== 'All') {
      filter.subject = req.query.subject;
    }
    const questions = await Question.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: questions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET a single question by ID
router.get('/:id', async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }
    res.json({ success: true, data: question });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST a new question
router.post('/', async (req, res) => {
  try {
    const { subject, question } = req.body;

    if (!subject || !question) {
      return res.status(400).json({ success: false, message: 'Subject and question are required' });
    }

    const newQuestion = new Question({ subject, question });
    const saved = await newQuestion.save();
    res.status(201).json({ success: true, data: saved });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE a question by ID
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Question.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }
    res.json({ success: true, message: 'Question deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST an answer to a question
router.post('/:id/answers', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ success: false, message: 'Answer text is required' });
    }

    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    question.answers.push({ text });
    const updated = await question.save();
    res.status(201).json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
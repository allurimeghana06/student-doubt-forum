const express = require('express');
const router = express.Router();
const Subject = require('../models/Subject');
const Question = require('../models/Question');

// GET all subjects
router.get('/', async (req, res) => {
  try {
    const subjects = await Subject.find().sort({ isDefault: -1, name: 1 });
    res.json({ success: true, data: subjects });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST a new custom subject
router.post('/', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Subject name is required' });
    }

    // Check for duplicate (case-insensitive)
    const existing = await Subject.findOne({ name: { $regex: new RegExp(`^${name.trim()}$`, 'i') } });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Subject already exists' });
    }

    const subject = await new Subject({ name: name.trim() }).save();
    res.status(201).json({ success: true, data: subject });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE a subject (only if no questions use it)
router.delete('/:id', async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id);
    if (!subject) return res.status(404).json({ success: false, message: 'Subject not found' });
    if (subject.isDefault) return res.status(403).json({ success: false, message: 'Cannot delete default subjects' });

    const count = await Question.countDocuments({ subject: subject.name });
    if (count > 0) {
      return res.status(400).json({ success: false, message: `Cannot delete: ${count} question(s) use this subject` });
    }

    await Subject.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Subject deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST cleanup: delete all custom subjects with no questions
router.post('/cleanup', async (req, res) => {
  try {
    const customSubjects = await Subject.find({ isDefault: false });
    const deleted = [];

    for (const subject of customSubjects) {
      const count = await Question.countDocuments({ subject: subject.name });
      if (count === 0) {
        await Subject.findByIdAndDelete(subject._id);
        deleted.push(subject.name);
      }
    }

    res.json({ success: true, deleted });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
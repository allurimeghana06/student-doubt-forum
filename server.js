require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const questionRoutes = require('./routes/questions');
const subjectRoutes = require('./routes/subjects');
const Subject = require('./models/Subject');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/student-doubt-forum';

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/questions', questionRoutes);
app.use('/api/subjects', subjectRoutes);

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

async function seedDefaultSubjects() {
  const count = await Subject.countDocuments({ isDefault: true });
  if (count === 0) {
    const defaults = ['DSA', 'Java', 'FSWD'];
    await Subject.insertMany(defaults.map(name => ({ name, isDefault: true })));
    console.log('✅ Default subjects seeded');
  }
}

mongoose
  .connect(MONGODB_URI)
  .then(async () => {
    console.log('✅ Connected to MongoDB');
    await seedDefaultSubjects();
    app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });
# 📚 Student Doubt Forum

A full-stack Student Doubt Forum built with **Node.js**, **Express**, and **MongoDB**.

## Features
- Post questions by subject
- Filter questions by subject
- Answer questions via a modal popup
- Delete questions
- Fully connected to MongoDB

---

## Project Structure

```
student-doubt-forum/
├── models/
│   └── Question.js        # Mongoose schema (Question + embedded Answers)
├── routes/
│   └── questions.js       # REST API routes
├── public/
│   ├── index.html         # Frontend UI
│   ├── css/style.css      # Styles
│   └── js/main.js         # Frontend JS (fetch API calls)
├── server.js              # Express app entry point
├── .env                   # Environment variables
└── package.json
```

---

## Setup & Run

### 1. Prerequisites
- [Node.js](https://nodejs.org/) v16+
- [MongoDB](https://www.mongodb.com/try/download/community) running locally **or** a [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) URI

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment
Edit `.env`:
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/student-doubt-forum
```
For MongoDB Atlas, replace the URI with your Atlas connection string.

### 4. Start the server
```bash
# Production
npm start

# Development (auto-restart on changes)
npm run dev
```

### 5. Open in browser
```
http://localhost:3000
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/questions` | Get all questions |
| GET | `/api/questions?subject=Math` | Filter by subject |
| GET | `/api/questions/:id` | Get single question |
| POST | `/api/questions` | Post a new question |
| DELETE | `/api/questions/:id` | Delete a question |
| POST | `/api/questions/:id/answers` | Add answer to a question |

---

## Subjects Available
Math, Science, English, History, Computer Science, Other

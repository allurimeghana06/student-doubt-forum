let currentQuestionId = null;

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}
function showError(id, msg) { const el = document.getElementById(id); if (el) el.textContent = msg; }
function clearError(id) { const el = document.getElementById(id); if (el) el.textContent = ''; }
function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;');
}

// ── Subjects ──────────────────────────────────────────────────────────────

async function loadSubjects() {
  try {
    const res = await fetch('/api/subjects');
    const data = await res.json();
    if (!data.success) throw new Error(data.message);

    const subjects = data.data;

    // Populate filter dropdown
    const filterEl = document.getElementById('filterSubject');
    const filterVal = filterEl.value;
    filterEl.innerHTML = '<option value="All">All</option>';
    subjects.forEach(s => {
      const opt = document.createElement('option');
      opt.value = s.name;
      opt.textContent = s.name;
      filterEl.appendChild(opt);
    });
    if (filterVal) filterEl.value = filterVal;

    // Populate question subject dropdown
    const subjectEl = document.getElementById('subject');
    const subjectVal = subjectEl.value;
    subjectEl.innerHTML = '<option value="">Select Subject</option>';
    subjects.forEach(s => {
      const opt = document.createElement('option');
      opt.value = s.name;
      opt.textContent = s.name;
      subjectEl.appendChild(opt);
    });
    if (subjectVal) subjectEl.value = subjectVal;

    // Render custom subject tags
    const tagsDiv = document.getElementById('customSubjectsList');
    tagsDiv.innerHTML = subjects.map(s => `
      <span class="subject-tag ${s.isDefault ? 'is-default' : ''}">
        ${escapeHtml(s.name)}
        ${!s.isDefault ? `<button class="tag-delete" onclick="deleteSubject('${s._id}', '${escapeHtml(s.name)}')" title="Delete subject">✕</button>` : ''}
      </span>
    `).join('');

  } catch (err) {
    console.error('Error loading subjects:', err.message);
  }
}

async function addSubject() {
  clearError('subjectError');
  const input = document.getElementById('newSubjectInput');
  const name = input.value.trim();
  if (!name) return showError('subjectError', 'Please enter a subject name.');

  try {
    const res = await fetch('/api/subjects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.message);
    input.value = '';
    await loadSubjects();
  } catch (err) {
    showError('subjectError', err.message);
  }
}

async function deleteSubject(id, name) {
  if (!confirm(`Delete subject "${name}"? It will only be deleted if no questions use it.`)) return;
  try {
    const res = await fetch(`/api/subjects/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!data.success) throw new Error(data.message);
    await loadSubjects();
  } catch (err) {
    showError('subjectError', err.message);
  }
}

// Auto-cleanup empty custom subjects
async function cleanupEmptySubjects() {
  try {
    await fetch('/api/subjects/cleanup', { method: 'POST' });
    await loadSubjects();
  } catch (err) {
    console.error('Cleanup error:', err.message);
  }
}

// Enter key on subject input
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('newSubjectInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addSubject();
  });
});

// ── Questions ─────────────────────────────────────────────────────────────

async function loadQuestions() {
  const subject = document.getElementById('filterSubject').value;
  const list = document.getElementById('questionsList');
  list.innerHTML = '<p class="loading">Loading...</p>';

  try {
    const url = subject && subject !== 'All'
      ? `/api/questions?subject=${encodeURIComponent(subject)}`
      : '/api/questions';

    const res = await fetch(url);
    const data = await res.json();
    if (!data.success) throw new Error(data.message);

    if (data.data.length === 0) {
      list.innerHTML = '<p class="no-questions">No questions yet. Be the first to ask!</p>';
      return;
    }

    list.innerHTML = data.data.map(q => `
      <div class="question-card" onclick="openModal('${q._id}')">
        <div class="q-header">
          <span class="q-subject">${escapeHtml(q.subject)}</span>
          <span class="q-date">${formatDate(q.createdAt)}</span>
        </div>
        <p class="q-text">${escapeHtml(q.question)}</p>
        <div class="q-footer">
          <span class="answer-count">💬 ${q.answers.length} answer${q.answers.length !== 1 ? 's' : ''}</span>
          <button class="btn-answer" onclick="event.stopPropagation(); openModal('${q._id}')">Answer</button>
          <button class="btn-delete" onclick="event.stopPropagation(); deleteQuestion('${q._id}')">🗑 Delete</button>
        </div>
      </div>
    `).join('');

  } catch (err) {
    list.innerHTML = `<p class="no-questions">Error: ${err.message}</p>`;
  }
}

async function postQuestion() {
  clearError('formError');
  const subject = document.getElementById('subject').value;
  const question = document.getElementById('questionText').value.trim();

  if (!subject) return showError('formError', 'Please select a subject.');
  if (!question) return showError('formError', 'Please enter your question.');

  try {
    const res = await fetch('/api/questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subject, question })
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.message);

    document.getElementById('subject').value = '';
    document.getElementById('questionText').value = '';
    document.getElementById('filterSubject').value = 'All';
    await loadQuestions();
  } catch (err) {
    showError('formError', err.message);
  }
}

async function deleteQuestion(id) {
  if (!confirm('Delete this question?')) return;
  try {
    const res = await fetch(`/api/questions/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!data.success) throw new Error(data.message);
    await cleanupEmptySubjects(); // auto-cleanup after delete
    await loadQuestions();
  } catch (err) {
    alert('Error: ' + err.message);
  }
}

// ── Modal ─────────────────────────────────────────────────────────────────

async function openModal(id) {
  currentQuestionId = id;
  clearError('answerError');
  document.getElementById('answerText').value = '';

  try {
    const res = await fetch(`/api/questions/${id}`);
    const data = await res.json();
    if (!data.success) throw new Error(data.message);

    const q = data.data;
    document.getElementById('modalQuestion').textContent = q.question;

    const answersDiv = document.getElementById('modalAnswers');
    answersDiv.innerHTML = q.answers.length === 0
      ? '<p class="no-answers">No answers yet. Be the first!</p>'
      : q.answers.map(a => `
          <div class="answer-item">
            <p>${escapeHtml(a.text)}</p>
            <p class="ans-date">${formatDate(a.createdAt)}</p>
          </div>
        `).join('');

    document.getElementById('answerModal').classList.remove('hidden');
    document.getElementById('modalOverlay').classList.remove('hidden');
  } catch (err) {
    alert('Error: ' + err.message);
  }
}

function closeModal() {
  document.getElementById('answerModal').classList.add('hidden');
  document.getElementById('modalOverlay').classList.add('hidden');
  currentQuestionId = null;
}

async function submitAnswer() {
  clearError('answerError');
  const text = document.getElementById('answerText').value.trim();
  if (!text) return showError('answerError', 'Please write an answer.');

  try {
    const res = await fetch(`/api/questions/${currentQuestionId}/answers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.message);
    document.getElementById('answerText').value = '';
    await openModal(currentQuestionId);
    await loadQuestions();
  } catch (err) {
    showError('answerError', err.message);
  }
}

document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

// ── Init ──────────────────────────────────────────────────────────────────
(async () => {
  await loadSubjects();
  await loadQuestions();
})();

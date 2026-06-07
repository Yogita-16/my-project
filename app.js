const taskInput = document.getElementById('taskInput');
const addBtn    = document.getElementById('addBtn');
const taskList  = document.getElementById('taskList');
const statsEl   = document.getElementById('stats');
const themeBtn  = document.getElementById('themeBtn');

let tasks = JSON.parse(localStorage.getItem('taskflow-tasks') || '[]');

function save() { localStorage.setItem('taskflow-tasks', JSON.stringify(tasks)); }

function render() {
  taskList.innerHTML = '';
  if (tasks.length === 0) {
    taskList.innerHTML = '<div class="empty">No tasks yet. Add one above!</div>';
  } else {
    tasks.forEach((t, i) => {
      const li = document.createElement('li');
      li.className = 'task-item' + (t.done ? ' done' : '');
      li.innerHTML = `
        <button class="check-btn${t.done ? ' checked' : ''}" onclick="toggle(${i})" aria-label="Mark complete">${t.done ? '✓' : ''}</button>
        <span class="task-text">${esc(t.text)}</span>
        <button class="del-btn" onclick="remove(${i})" aria-label="Delete">✕</button>`;
      taskList.appendChild(li);
    });
  }
  const done  = tasks.filter(t => t.done).length;
  const total = tasks.length;
  statsEl.innerHTML = total
    ? `<div class="stat">Total: <span>${total}</span></div><div class="stat">Done: <span>${done}</span></div><div class="stat">Left: <span>${total - done}</span></div>`
    : '';
}

function addTask() {
  const text = taskInput.value.trim();
  if (!text) return;
  tasks.push({ text, done: false });
  save(); render();
  taskInput.value = '';
}

function toggle(i) { tasks[i].done = !tasks[i].done; save(); render(); }
function remove(i) { tasks.splice(i, 1); save(); render(); }
function esc(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keydown', e => e.key === 'Enter' && addTask());

themeBtn.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  themeBtn.textContent = document.body.classList.contains('dark') ? 'Light' : 'Dark';
});

// seed tasks on first visit
if (tasks.length === 0) {
  tasks = [
    { text: 'Set up Git repository', done: true },
    { text: 'Create feature branches', done: true },
    { text: 'Merge branches into main', done: false },
    { text: 'Deploy to Vercel', done: false },
  ];
  save();
}

render();

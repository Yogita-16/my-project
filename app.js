const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const statsEl = document.getElementById("stats");
const themeBtn = document.getElementById("themeBtn");

let tasks = JSON.parse(localStorage.getItem("taskflow-tasks") || "[]");
let filter = "all"; // ← NEW: tracks active filter ('all' | 'active' | 'done')

function save() {
  localStorage.setItem("taskflow-tasks", JSON.stringify(tasks));
}

// ─── NEW: render filter buttons above the task list ───────────────────────
function renderFilters() {
  // remove old filter bar if it exists so we don't duplicate it
  const old = document.getElementById("filter-bar");
  if (old) old.remove();

  const bar = document.createElement("div");
  bar.id = "filter-bar";
  bar.className = "stats";
  bar.style.marginBottom = "8px";

  ["all", "active", "done"].forEach((f) => {
    const btn = document.createElement("button");
    btn.className = "stat filter-btn";
    btn.textContent = f.charAt(0).toUpperCase() + f.slice(1);
    btn.style.cursor = "pointer";
    btn.style.border =
      filter === f ? "0.5px solid var(--accent)" : "0.5px solid var(--border)";
    btn.style.color = filter === f ? "var(--accent)" : "var(--muted)";
    btn.style.fontWeight = filter === f ? "600" : "400";
    btn.addEventListener("click", () => {
      filter = f;
      render(); // re-render everything when filter changes
    });
    bar.appendChild(btn);
  });

  // insert the bar just before the task list
  taskList.before(bar);
}

// ─── UPDATED: render() now filters which tasks to show ────────────────────
function render() {
  taskList.innerHTML = "";

  // decide which tasks to show based on active filter
  const visible = tasks.filter((t) => {
    if (filter === "active") return !t.done;
    if (filter === "done") return t.done;
    return true; // 'all'
  });

  if (tasks.length === 0) {
    taskList.innerHTML =
      '<div class="empty">No tasks yet. Add one above!</div>';
  } else if (visible.length === 0) {
    taskList.innerHTML = `<div class="empty">No ${filter} tasks.</div>`;
  } else {
    visible.forEach((t) => {
      // use real index in tasks[] so toggle/remove still work correctly
      const i = tasks.indexOf(t);
      const li = document.createElement("li");
      li.className = "task-item" + (t.done ? " done" : "");
      li.innerHTML = `
        <button class="check-btn${t.done ? " checked" : ""}" onclick="toggle(${i})" aria-label="Mark complete">${t.done ? "✓" : ""}</button>
        <span class="task-text">${esc(t.text)}</span>
        <button class="del-btn" onclick="remove(${i})" aria-label="Delete">✕</button>`;
      taskList.appendChild(li);
    });
  }

  // stats bar
  const done = tasks.filter((t) => t.done).length;
  const total = tasks.length;
  statsEl.innerHTML = total
    ? `<div class="stat">Total: <span>${total}</span></div><div class="stat">Done: <span>${done}</span></div><div class="stat">Left: <span>${total - done}</span></div>`
    : "";

  // always redraw filter buttons (keeps highlight in sync)
  renderFilters();
}

// ─── unchanged below ──────────────────────────────────────────────────────
function addTask() {
  const text = taskInput.value.trim();
  if (!text) return;
  tasks.push({ text, done: false });
  save();
  render();
  taskInput.value = "";
}

function toggle(i) {
  tasks[i].done = !tasks[i].done;
  save();
  render();
}
function remove(i) {
  tasks.splice(i, 1);
  save();
  render();
}
function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

addBtn.addEventListener("click", addTask);
taskInput.addEventListener("keydown", (e) => e.key === "Enter" && addTask());

themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  themeBtn.textContent = document.body.classList.contains("dark")
    ? "Light"
    : "Dark";
});

// seed tasks on first visit
if (tasks.length === 0) {
  tasks = [
    { text: "Set up Git repository", done: true },
    { text: "Create feature branches", done: true },
    { text: "Merge branches into main", done: false },
    { text: "Deploy to Vercel", done: false },
  ];
  save();
}

render();

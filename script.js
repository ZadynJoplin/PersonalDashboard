/* ============================================
   PERSONAL DASHBOARD
   All data is saved to localStorage, so it
   stays on THIS browser/device between visits.
   ============================================ */

// ---------- Storage keys ----------
const KEYS = {
  tasks: "dashboard.tasks",
  notes: "dashboard.notes",
  schedule: "dashboard.schedule",
  links: "dashboard.links",
};

// ---------- Generic storage helpers ----------
function loadList(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Failed to read", key, e);
    return [];
  }
}

function saveList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch (e) {
    console.error("Failed to save", key, e);
  }
}

function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// ============================================
// CLOCK + DATE
// ============================================
function updateClock() {
  const now = new Date();
  const dateEl = document.getElementById("todayDate");
  const clockEl = document.getElementById("clock");

  dateEl.textContent = now.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  clockEl.textContent = now.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}
updateClock();
setInterval(updateClock, 1000 * 30);

// ============================================
// TASKS
// ============================================
let tasks = loadList(KEYS.tasks);

function renderTasks() {
  const list = document.getElementById("taskList");
  const empty = document.getElementById("taskEmpty");
  list.innerHTML = "";

  // Priority items float to the top; within each group, newest first.
  const sorted = [...tasks].sort((a, b) => {
    if (a.priority !== b.priority) return a.priority === "priority" ? -1 : 1;
    return b.createdAt - a.createdAt;
  });

  sorted.forEach((task) => {
    const li = document.createElement("li");
    li.className = "item" + (task.done ? " done" : "");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", `Mark "${task.text}" as done`);
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const text = document.createElement("span");
    text.className = "item-text";
    text.textContent = task.text;

    li.appendChild(checkbox);
    li.appendChild(text);

    if (task.priority === "priority") {
      const flag = document.createElement("span");
      flag.className = "priority-flag";
      flag.textContent = "PRIORITY";
      li.appendChild(flag);
    }

    const del = document.createElement("button");
    del.className = "delete-btn";
    del.innerHTML = "&times;";
    del.setAttribute("aria-label", `Delete "${task.text}"`);
    del.addEventListener("click", () => deleteTask(task.id));
    li.appendChild(del);

    list.appendChild(li);
  });

  empty.style.display = tasks.length === 0 ? "block" : "none";
}

function addTask(text, priority) {
  tasks.push({ id: makeId(), text, priority, done: false, createdAt: Date.now() });
  saveList(KEYS.tasks, tasks);
  renderTasks();
}

function toggleTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (task) task.done = !task.done;
  saveList(KEYS.tasks, tasks);
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveList(KEYS.tasks, tasks);
  renderTasks();
}

document.getElementById("taskForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("taskInput");
  const priority = document.getElementById("taskPriority").value;
  const text = input.value.trim();
  if (!text) return;
  addTask(text, priority);
  input.value = "";
  input.focus();
});

// ============================================
// NOTES
// ============================================
let notes = loadList(KEYS.notes);

function renderNotes() {
  const list = document.getElementById("noteList");
  const empty = document.getElementById("noteEmpty");
  list.innerHTML = "";

  const sorted = [...notes].sort((a, b) => b.createdAt - a.createdAt);

  sorted.forEach((note) => {
    const li = document.createElement("li");
    li.className = "item";

    const text = document.createElement("span");
    text.className = "item-text";
    text.textContent = note.text;
    li.appendChild(text);

    const del = document.createElement("button");
    del.className = "delete-btn";
    del.innerHTML = "&times;";
    del.setAttribute("aria-label", "Delete note");
    del.addEventListener("click", () => deleteNote(note.id));
    li.appendChild(del);

    list.appendChild(li);
  });

  empty.style.display = notes.length === 0 ? "block" : "none";
}

function addNote(text) {
  notes.push({ id: makeId(), text, createdAt: Date.now() });
  saveList(KEYS.notes, notes);
  renderNotes();
}

function deleteNote(id) {
  notes = notes.filter((n) => n.id !== id);
  saveList(KEYS.notes, notes);
  renderNotes();
}

document.getElementById("noteForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("noteInput");
  const text = input.value.trim();
  if (!text) return;
  addNote(text);
  input.value = "";
  input.focus();
});

// ============================================
// SCHEDULE
// ============================================
let schedule = loadList(KEYS.schedule);

function formatTime(timeStr) {
  const [h, m] = timeStr.split(":").map(Number);
  const d = new Date();
  d.setHours(h, m);
  return d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

function renderSchedule() {
  const list = document.getElementById("scheduleList");
  const empty = document.getElementById("scheduleEmpty");
  list.innerHTML = "";

  const sorted = [...schedule].sort((a, b) => a.time.localeCompare(b.time));

  sorted.forEach((entry) => {
    const li = document.createElement("li");
    li.className = "item";

    const time = document.createElement("span");
    time.className = "item-time";
    time.textContent = formatTime(entry.time);
    li.appendChild(time);

    const text = document.createElement("span");
    text.className = "item-text";
    text.textContent = entry.text;
    li.appendChild(text);

    const del = document.createElement("button");
    del.className = "delete-btn";
    del.innerHTML = "&times;";
    del.setAttribute("aria-label", `Delete "${entry.text}"`);
    del.addEventListener("click", () => deleteScheduleEntry(entry.id));
    li.appendChild(del);

    list.appendChild(li);
  });

  empty.style.display = schedule.length === 0 ? "block" : "none";
}

function addScheduleEntry(time, text) {
  schedule.push({ id: makeId(), time, text });
  saveList(KEYS.schedule, schedule);
  renderSchedule();
}

function deleteScheduleEntry(id) {
  schedule = schedule.filter((s) => s.id !== id);
  saveList(KEYS.schedule, schedule);
  renderSchedule();
}

document.getElementById("scheduleForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const timeInput = document.getElementById("scheduleTime");
  const textInput = document.getElementById("scheduleInput");
  const time = timeInput.value;
  const text = textInput.value.trim();
  if (!time || !text) return;
  addScheduleEntry(time, text);
  timeInput.value = "";
  textInput.value = "";
  textInput.focus();
});

// ============================================
// LINKS
// ============================================
let links = loadList(KEYS.links);

function normalizeUrl(url) {
  if (!/^https?:\/\//i.test(url)) return "https://" + url;
  return url;
}

function renderLinks() {
  const list = document.getElementById("linkList");
  const empty = document.getElementById("linkEmpty");
  list.innerHTML = "";

  const sorted = [...links].sort((a, b) => b.createdAt - a.createdAt);

  sorted.forEach((link) => {
    const li = document.createElement("li");
    li.className = "item";

    const a = document.createElement("a");
    a.className = "item-link";
    a.href = link.url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = link.label || link.url;
    li.appendChild(a);

    const del = document.createElement("button");
    del.className = "delete-btn";
    del.innerHTML = "&times;";
    del.setAttribute("aria-label", `Delete link "${link.label}"`);
    del.addEventListener("click", () => deleteLink(link.id));
    li.appendChild(del);

    list.appendChild(li);
  });

  empty.style.display = links.length === 0 ? "block" : "none";
}

function addLink(label, url) {
  links.push({ id: makeId(), label, url: normalizeUrl(url), createdAt: Date.now() });
  saveList(KEYS.links, links);
  renderLinks();
}

function deleteLink(id) {
  links = links.filter((l) => l.id !== id);
  saveList(KEYS.links, links);
  renderLinks();
}

document.getElementById("linkForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const labelInput = document.getElementById("linkLabel");
  const urlInput = document.getElementById("linkUrl");
  const label = labelInput.value.trim();
  const url = urlInput.value.trim();
  if (!url) return;
  addLink(label, url);
  labelInput.value = "";
  urlInput.value = "";
  labelInput.focus();
});

// ============================================
// CLEAR ALL DATA
// ============================================
document.getElementById("clearAllBtn").addEventListener("click", () => {
  const confirmed = confirm(
    "This will permanently delete all tasks, notes, schedule entries, and links saved in this browser. Continue?"
  );
  if (!confirmed) return;

  Object.values(KEYS).forEach((key) => localStorage.removeItem(key));
  tasks = [];
  notes = [];
  schedule = [];
  links = [];
  renderTasks();
  renderNotes();
  renderSchedule();
  renderLinks();
});

// ============================================
// INITIAL RENDER
// ============================================
renderTasks();
renderNotes();
renderSchedule();
renderLinks();

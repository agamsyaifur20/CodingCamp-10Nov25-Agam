// ELEMENTS
const form = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const dateInput = document.getElementById("dateInput");
const todoBody = document.getElementById("todoBody");
const emptyRow = document.getElementById("emptyRow");
const deleteAllBtn = document.getElementById("deleteAllBtn");
const filterSelect = document.getElementById("filterSelect");
const themeToggle = document.getElementById("themeToggle");

let todos = [];

// -------------------------
// THEME INIT
// -------------------------
function initTheme(){
  const saved = localStorage.getItem("theme") || "dark";
  if (saved === "light"){
    document.body.classList.add("light");
    themeToggle.textContent = "☀️";
  } else {
    document.body.classList.remove("light");
    themeToggle.textContent = "🌙";
  }
}
initTheme();

themeToggle.addEventListener("click", () => {
  const becameLight = document.body.classList.toggle("light");
  localStorage.setItem("theme", becameLight ? "light" : "dark");
  themeToggle.textContent = becameLight ? "☀️" : "🌙";
});

// -------------------------
// CRUD + FILTER
// -------------------------
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = todoInput.value.trim();
  const date = dateInput.value;

  if (!text) { alert("Please enter a task."); return; }
  if (!date) { alert("Please select a date."); return; }

  todos.push({ id: Date.now(), text, date, status: "Pending" });
  form.reset();
  render();
});

function getFilteredTodos(){
  const mode = filterSelect.value;
  const today = new Date().toISOString().split("T")[0];

  if (mode === "today") return todos.filter(t => t.date === today);
  if (mode === "upcoming") return todos.filter(t => t.date > today);
  if (mode === "completed") return todos.filter(t => t.status === "Done");
  return todos;
}

function render(){
  todoBody.innerHTML = "";
  const list = getFilteredTodos();

  if (list.length === 0){
    todoBody.appendChild(emptyRow);
    emptyRow.style.display = "table-row";
    return;
  }

  emptyRow.style.display = "none";

  list.forEach(t => {
    const tr = document.createElement("tr");

    // format date (YYYY-MM-DD -> dd/mm/yyyy) for nicer display
    const [y,m,d] = t.date.split("-");
    const prettyDate = `${d}/${m}/${y}`;

    tr.innerHTML = `
      <td class="task-cell">${escapeHtml(t.text)}</td>
      <td>${prettyDate}</td>
      <td>${t.status}</td>
      <td>
        <button class="action-btn done-btn" onclick="markDone(${t.id})">Done</button>
        <button class="action-btn delete-btn" onclick="deleteTodo(${t.id})">Delete</button>
      </td>
    `;
    todoBody.appendChild(tr);
  });
}

// attach functions to window so inline onclick works
window.deleteTodo = function(id){
  todos = todos.filter(t => t.id !== id);
  render();
};

window.markDone = function(id){
  todos = todos.map(t => t.id === id ? {...t, status: "Done"} : t);
  render();
};

filterSelect.addEventListener("change", render);

deleteAllBtn.addEventListener("click", () => {
  if (!todos.length) return;
  if (confirm("Delete all tasks?")) {
    todos = [];
    render();
  }
});

// small helper to avoid simple injection if user types HTML
function escapeHtml(text){
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
  return String(text).replace(/[&<>"']/g, m => map[m]);
}

// initial render
render();

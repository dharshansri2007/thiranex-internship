const STORAGE_KEY = "taskflow_todos_v1";

// Application state
let todos = loadTodos();
let currentFilter = "all";
let editingId = null;

// DOM references
const todoForm = document.getElementById("todo-form");
const todoInput = document.getElementById("todo-input");
const todoList = document.getElementById("todo-list");
const filtersContainer = document.querySelector(".filters");
const clearCompletedBtn = document.getElementById("clear-completed");
const taskStats = document.getElementById("task-stats");
const emptyState = document.getElementById("empty-state");

function loadTodos() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveTodos() {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function getFilteredTodos() {
  if (currentFilter === "active") {
    return todos.filter((todo) => !todo.completed);
  }
  if (currentFilter === "completed") {
    return todos.filter((todo) => todo.completed);
  }
  return todos;
}

function createTodoElement(todo) {
  const li = document.createElement("li");
  li.className = `todo-item${todo.completed ? " completed" : ""}`;
  li.dataset.id = todo.id;

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "todo-checkbox";
  checkbox.checked = todo.completed;
  checkbox.setAttribute("aria-label", `Mark "${todo.text}" as ${todo.completed ? "incomplete" : "complete"}`);

  li.appendChild(checkbox);

  if (editingId === todo.id) {
    const editInput = document.createElement("input");
    editInput.type = "text";
    editInput.className = "edit-input";
    editInput.value = todo.text;
    editInput.maxLength = 140;
    editInput.setAttribute("aria-label", "Edit task description");

    const actions = document.createElement("div");
    actions.className = "item-actions";

    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "action-btn save";
    saveBtn.dataset.action = "save";
    saveBtn.textContent = "Save";

    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.className = "action-btn";
    cancelBtn.dataset.action = "cancel";
    cancelBtn.textContent = "Cancel";

    actions.append(saveBtn, cancelBtn);
    li.append(editInput, actions);
  } else {
    const textSpan = document.createElement("span");
    textSpan.className = "todo-text";
    textSpan.textContent = todo.text;

    const actions = document.createElement("div");
    actions.className = "item-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "action-btn";
    editBtn.dataset.action = "edit";
    editBtn.textContent = "Edit";

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "action-btn delete";
    deleteBtn.dataset.action = "delete";
    deleteBtn.textContent = "Delete";

    actions.append(editBtn, deleteBtn);
    li.append(textSpan, actions);
  }

  return li;
}

function render() {
  const visibleTodos = getFilteredTodos();
  todoList.innerHTML = "";

  const fragment = document.createDocumentFragment();
  visibleTodos.forEach((todo) => {
    fragment.appendChild(createTodoElement(todo));
  });
  todoList.appendChild(fragment);

  const activeCount = todos.filter((todo) => !todo.completed).length;
  taskStats.textContent = `${activeCount} ${activeCount === 1 ? "item" : "items"} left`;
  emptyState.hidden = visibleTodos.length > 0;

  if (editingId) {
    const activeEditInput = todoList.querySelector(".edit-input");
    if (activeEditInput) {
      activeEditInput.focus();
      activeEditInput.setSelectionRange(activeEditInput.value.length, activeEditInput.value.length);
    }
  }
}

// Create
todoForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = todoInput.value.trim();
  if (!text) return;

  todos.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    text,
    completed: false,
  });

  todoInput.value = "";
  saveTodos();
  render();
});

// Delegated event listener for Toggle, Edit, Save, Cancel, and Delete
todoList.addEventListener("click", (event) => {
  const item = event.target.closest(".todo-item");
  if (!item) return;
  const id = item.dataset.id;

  if (event.target.classList.contains("todo-checkbox")) {
    todos = todos.map((todo) =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    saveTodos();
    render();
    return;
  }

  const action = event.target.dataset.action;
  if (!action) return;

  if (action === "delete") {
    todos = todos.filter((todo) => todo.id !== id);
    if (editingId === id) editingId = null;
    saveTodos();
    render();
  } else if (action === "edit") {
    editingId = id;
    render();
  } else if (action === "cancel") {
    editingId = null;
    render();
  } else if (action === "save") {
    commitEdit(item, id);
  }
});

// Support Enter to save and Escape to cancel during inline edit
todoList.addEventListener("keydown", (event) => {
  if (!event.target.classList.contains("edit-input")) return;
  const item = event.target.closest(".todo-item");
  if (!item) return;

  if (event.key === "Enter") {
    event.preventDefault();
    commitEdit(item, item.dataset.id);
  } else if (event.key === "Escape") {
    editingId = null;
    render();
  }
});

function commitEdit(item, id) {
  const input = item.querySelector(".edit-input");
  const updatedText = input ? input.value.trim() : "";
  if (!updatedText) return;

  todos = todos.map((todo) =>
    todo.id === id ? { ...todo, text: updatedText } : todo
  );
  editingId = null;
  saveTodos();
  render();
}

// Delegated event listener for Filter buttons
filtersContainer.addEventListener("click", (event) => {
  const btn = event.target.closest(".filter-btn");
  if (!btn) return;

  currentFilter = btn.dataset.filter;
  document.querySelectorAll(".filter-btn").forEach((el) => {
    const isActive = el === btn;
    el.classList.toggle("active", isActive);
    el.setAttribute("aria-pressed", String(isActive));
  });
  render();
});

// Clear completed tasks
clearCompletedBtn.addEventListener("click", () => {
  todos = todos.filter((todo) => !todo.completed);
  saveTodos();
  render();
});

// Initial render
render();
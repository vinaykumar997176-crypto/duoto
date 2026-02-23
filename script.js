//=== DOM ELEMENTS ===
const input = document.getElementById("todo-input");
const addBtn = document.getElementById("add-btn");
const todoList = document.getElementById("todo-list");
const searchInput = document.getElementById("search-input");
const emptyState = document.getElementById("empty-state");

//=== APPLICATION STATE ===
const saved = localStorage.getItem("todos");
const todos = saved ? JSON.parse(saved) : [];

let currentFilter = "all";
let searchQuery = "";

//=== DATA PERSISTENCE ===
/**
 * Save all todos to localStorage
 */
function SAVETODOS() {
    localStorage.setItem("todos", JSON.stringify(todos));
}

/**
 * Create a unique ID for each task
 */
function generateTaskId() {
    return Date.now() + Math.random().toString(36).substr(2, 9);
}

//=== INPUT VALIDATION ===
/**
 * Validate task input before adding
 */
function validateInput(text) {
    // Check if input is empty
    if (!text || text.trim().length === 0) {
        showError("⚠️ Task cannot be empty!");
        return false;
    }
    
    // Check if input is too long
    if (text.trim().length > 200) {
        showError("⚠️ Task is too long (max 200 characters)");
        return false;
    }
    
    // Check for special characters (allow basic punctuation)
    if (!/^[a-zA-Z0-9\s\-.,!?()']*$/.test(text)) {
        // Allow most characters, just validate it exists
    }
    
    return true;
}

//=== USER FEEDBACK ===
function showError(message) {
    alert(message);
}

//=== STATISTICS ===
function updateStats() {
    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;
    const active = total - completed;
    
    const totalEl = document.getElementById("total-count");
    const completedEl = document.getElementById("completed-count");
    const activeEl = document.getElementById("active-count");
    
    if (totalEl) totalEl.textContent = total;
    if (completedEl) completedEl.textContent = completed;
    if (activeEl) activeEl.textContent = active;
}

//=== FILTER LOGIC ===
/**
 * Get filtered todos based on search query and status filter
 */
function getFilteredTodos() {
    let filtered = todos;

    // Apply search filter
    if (searchQuery.trim()) {
        filtered = filtered.filter(todo =>
            todo.text.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }

    // Apply status filter
    if (currentFilter === "active") {
        filtered = filtered.filter(todo => !todo.completed);
    } else if (currentFilter === "completed") {
        filtered = filtered.filter(todo => todo.completed);
    }

    return filtered;
}

//=== CREATE TODO ELEMENT ===
/**
 * Create a DOM node for a todo item
 */
function createTodoElement(todo, originalIndex) {
    const li = document.createElement("li");
    
    if (todo.completed) {
        li.classList.add("completed");
    }
    
    // Checkbox for marking complete
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = !!todo.completed;
    
    checkbox.addEventListener("change", () => {
        todos[originalIndex].completed = checkbox.checked;
        SAVETODOS();
        renderTodos();
    });

    // Task text label
    const label = document.createElement("label");
    label.textContent = todo.text;
    label.style.cursor = "pointer";

    // Edit button
    const editBtn = document.createElement("button");
    editBtn.textContent = "✏️ Edit";
    editBtn.className = "btn-edit";
    editBtn.addEventListener("click", () => {
        editTodo(originalIndex);
    });

    // Delete button
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "🗑️ Delete";
    deleteBtn.className = "btn-delete";
    deleteBtn.addEventListener("click", () => {
        deleteTodo(originalIndex);
    });

    // Action buttons container
    const actionButtons = document.createElement("div");
    actionButtons.className = "action-buttons";
    actionButtons.appendChild(editBtn);
    actionButtons.appendChild(deleteBtn);

    // Assemble list item
    li.appendChild(checkbox);
    li.appendChild(label);
    li.appendChild(actionButtons);

    return li;
}

//=== CRUD OPERATIONS ===

/**
 * ADD TASK
 * Process: Validate → Create Object → Add to Array → Save → Render
 */
function addTask(taskText) {
    // STEP 1: VALIDATE INPUT
    if (!validateInput(taskText)) {
        return false;
    }

    // STEP 2: CREATE TASK OBJECT
    const newTask = {
        id: generateTaskId(),
        text: taskText.trim(),
        completed: false,
        createdAt: new Date().toISOString(),
        updatedAt: null
    };

    // STEP 3: ADD TO ARRAY
    todos.
    
    push(newTask);

    // STEP 4: SAVE TO LOCALSTORAGE
    SAVETODOS();

    // STEP 5: UPDATE UI
    renderTodos();
    input.value = "";
    input.focus();
    
    return true;
}

/**
 * EDIT TASK
 * Process: Get new text → Validate → Update Object → Save → Render
 */
function editTodo(index) {
    const currentText = todos[index].text;
    const newText = prompt("Edit your task:", currentText);
    
    if (newText === null) {
        return; // User cancelled
    }
    
    if (!validateInput(newText)) {
        return;
    }
    
    // STEP 1: UPDATE DATA
    todos[index].text = newText.trim();
    todos[index].updatedAt = new Date().toISOString();
    
    // STEP 2: SAVE TO LOCALSTORAGE
    SAVETODOS();
    
    // STEP 3: UPDATE UI
    renderTodos();
}

/**
 * DELETE TASK
 * Process: Confirm → Remove from Array → Save → Render
 */
function deleteTodo(index) {
    if (confirm("Are you sure you want to delete this task?")) {
        // STEP 1: REMOVE FROM ARRAY
        todos.splice(index, 1);
        
        // STEP 2: SAVE TO LOCALSTORAGE
        SAVETODOS();
        
        // STEP 3: UPDATE UI
        renderTodos();
    }
}

//=== RENDER TASK LIST ===
/**
 * Render the complete todo list on the page
 */
function renderTodos() {
    todoList.innerHTML = "";
    const filteredTodos = getFilteredTodos();
    
    // Update task count
    const taskCountElement = document.getElementById("task-count");
    if (taskCountElement) {
        taskCountElement.textContent = filteredTodos.length;
    }
    
    // Show empty state if no tasks match filter
    if (filteredTodos.length === 0) {
        if (emptyState) emptyState.style.display = "block";
        if (todoList) todoList.style.display = "none";
    } else {
        if (emptyState) emptyState.style.display = "none";
        if (todoList) todoList.style.display = "block";
    }
          
    // Render each filtered task
    filteredTodos.forEach((todo) => {
        const originalIndex = todos.indexOf(todo);
        const node = createTodoElement(todo, originalIndex);
        todoList.appendChild(node);
    });

    // Update statistics
    updateStats();
}

//=== EVENT LISTENERS ===

// Add button click
addBtn.addEventListener("click", () => {
    const text = input.value;
    addTask(text);
});

// Enter key in input field
input.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        addBtn.click();
    }
});

// Search input
if (searchInput) {
    searchInput.addEventListener("input", (e) => {
        searchQuery = e.target.value;
        renderTodos();
    });
}

//=== FILTER FUNCTIONS ===

/**
 * Filter tasks by status
 */
window.filterTasks = function(filter) {
    currentFilter = filter;
    
    // Update active button
    document.querySelectorAll(".filter-btn").forEach(btn => {
        btn.classList.remove("active");
    });
    if (event && event.target) {
        event.target.classList.add("active");
    }
    
    renderTodos();
};

/**
 * Clear all tasks
 */
window.clearAllTasks = function() {
    if (todos.length === 0) {
        showError("No tasks to clear!");
        return;
    }
    
    if (confirm("⚠️ Are you sure you want to delete ALL tasks? This cannot be undone.")) {
        todos.length = 0;
        SAVETODOS();
        searchQuery = "";
        if (searchInput) searchInput.value = "";
        currentFilter = "all";
        
        // Reset filter buttons
        document.querySelectorAll(".filter-btn").forEach((btn, index) => {
            if (index === 0) btn.classList.add("active");
            else btn.classList.remove("active");
        });
        
        renderTodos();
    }
};

//=== INITIALIZATION ===
renderTodos();
if (input) input.focus();
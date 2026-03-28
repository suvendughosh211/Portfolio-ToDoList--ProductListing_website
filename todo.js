// --- DOM ELEMENTS ---
const taskInput = document.getElementById('taskInput');
const dueDateInput = document.getElementById('dueDateInput');
const priorityInput = document.getElementById('priorityInput');
const categoryInput = document.getElementById('categoryInput');
const taskList = document.getElementById('taskList');
const searchInput = document.getElementById('searchInput');
const filterPriority = document.getElementById('filterPriority');
const filterCategory = document.getElementById('filterCategory');
const themeToggle = document.getElementById('themeToggle');

// --- DARK MODE LOGIC ---
let isDarkMode = localStorage.getItem('darkMode') === 'true';

function applyTheme() {
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        themeToggle.textContent = '☀️ Light Mode';
    } else {
        document.body.classList.remove('dark-mode');
        themeToggle.textContent = '🌙 Dark Mode';
    }
}

// Initialize Theme on Load
applyTheme();

themeToggle.addEventListener('click', () => {
    isDarkMode = !isDarkMode;
    localStorage.setItem('darkMode', isDarkMode);
    applyTheme();
});

// --- TASK MANAGEMENT LOGIC ---

document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    updateStats();
});

function addTask() {
    const taskText = taskInput.value.trim();
    const dueDate = dueDateInput.value;
    const priority = priorityInput.value;
    const category = categoryInput.value;
    
    if (taskText === '') {
        alert("Please enter a task description!");
        return;
    }

    const task = {
        id: Date.now(),
        text: taskText,
        completed: false,
        dueDate: dueDate,
        priority: priority,
        category: category,
        createdAt: new Date().toISOString()
    };

    let tasks = getTasksFromStorage();
    tasks.push(task);
    
    saveTasksToStorage(tasks);
    renderTasks();
    updateStats();
    
    // Reset Inputs
    taskInput.value = '';
    dueDateInput.value = '';
    priorityInput.value = 'medium';
    categoryInput.value = 'personal';
    taskInput.focus();
}

function toggleComplete(id) {
    let tasks = getTasksFromStorage();
    tasks = tasks.map(task => {
        if (task.id === id) {
            task.completed = !task.completed;
        }
        return task;
    });
    saveTasksToStorage(tasks);
    renderTasks();
    updateStats();
}

function deleteTask(id) {
    if(confirm("Are you sure you want to delete this task?")) {
        let tasks = getTasksFromStorage();
        tasks = tasks.filter(task => task.id !== id);
        saveTasksToStorage(tasks);
        renderTasks();
        updateStats();
    }
}

function editTask(id) {
    let tasks = getTasksFromStorage();
    const task = tasks.find(t => t.id === id);
    
    if (task) {
        document.getElementById('editTaskId').value = task.id;
        document.getElementById('editTaskInput').value = task.text;
        document.getElementById('editDueDateInput').value = task.dueDate;
        document.getElementById('editPriorityInput').value = task.priority;
        document.getElementById('editCategoryInput').value = task.category;
        
        document.getElementById('editModal').style.display = 'block';
    }
}

function saveEdit() {
    const id = parseInt(document.getElementById('editTaskId').value);
    const newText = document.getElementById('editTaskInput').value.trim();
    const newDueDate = document.getElementById('editDueDateInput').value;
    const newPriority = document.getElementById('editPriorityInput').value;
    const newCategory = document.getElementById('editCategoryInput').value;
    
    if (newText === '') {
        alert("Task cannot be empty!");
        return;
    }
    
    let tasks = getTasksFromStorage();
    tasks = tasks.map(task => {
        if (task.id === id) {
            return {
                ...task,
                text: newText,
                dueDate: newDueDate,
                priority: newPriority,
                category: newCategory
            };
        }
        return task;
    });
    
    saveTasksToStorage(tasks);
    closeModal();
    renderTasks();
    updateStats();
}

function closeModal() {
    document.getElementById('editModal').style.display = 'none';
}

function clearAllTasks() {
    if(confirm("⚠️ WARNING: Are you sure you want to delete ALL tasks? This cannot be undone!")) {
        localStorage.removeItem('myTasks');
        renderTasks();
        updateStats();
    }
}

function filterTasks() {
    renderTasks();
}

// --- HELPER FUNCTIONS ---

function getTasksFromStorage() {
    let tasks;
    if (localStorage.getItem('myTasks') === null) {
        tasks = [];
    } else {
        tasks = JSON.parse(localStorage.getItem('myTasks'));
    }
    return tasks;
}

function saveTasksToStorage(tasks) {
    localStorage.setItem('myTasks', JSON.stringify(tasks));
}

function loadTasks() {
    renderTasks();
    updateStats();
}

function updateStats() {
    const tasks = getTasksFromStorage();
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const remaining = total - completed;
    
    document.getElementById('totalTasks').textContent = total;
    document.getElementById('completedTasks').textContent = completed;
    document.getElementById('remainingTasks').textContent = remaining;
}

function getPriorityColor(priority) {
    switch(priority) {
        case 'high': return '#e74c3c';   // Red
        case 'medium': return '#f39c12'; // Orange
        case 'low': return '#27ae60';    // Green
        default: return '#3498db';       // Blue
    }
}

function getCategoryIcon(category) {
    const icons = {
        'work': '💼',
        'personal': '👤',
        'shopping': '🛒',
        'health': '❤️',
        'other': '📌'
    };
    return icons[category] || '📌';
}

function renderTasks() {
    const tasks = getTasksFromStorage();
    const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
    const priorityFilter = filterPriority ? filterPriority.value : 'all';
    const categoryFilter = filterCategory ? filterCategory.value : 'all';
    
    if (!taskList) return;
    taskList.innerHTML = '';

    let filteredTasks = tasks.filter(task => {
        const matchesSearch = task.text.toLowerCase().includes(searchTerm);
        const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
        const matchesCategory = categoryFilter === 'all' || task.category === categoryFilter;
        
        return matchesSearch && matchesPriority && matchesCategory;
    });

    // Sort: High Priority first, then by Due Date
    filteredTasks.sort((a, b) => {
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
            return priorityOrder[a.priority] - priorityOrder[b.priority];
        }
        if (a.dueDate && b.dueDate) {
            return new Date(a.dueDate) - new Date(b.dueDate);
        }
        return 0;
    });

    if (filteredTasks.length === 0) {
        taskList.innerHTML = '<li style="text-align: center; color: #95a5a6; padding: 20px; list-style: none;">No tasks found. Add a new task above!</li>';
        return;
    }

    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.style.borderLeft = `4px solid ${getPriorityColor(task.priority)}`;
        
        const dueDateDisplay = task.dueDate ? 
            `<span class="due-date">📅 ${new Date(task.dueDate).toLocaleDateString()}</span>` : '';
        
        const categoryDisplay = `<span class="category-tag">${getCategoryIcon(task.category)} ${task.category}</span>`;
        
        const priorityDisplay = `<span class="priority-tag" style="background-color: ${getPriorityColor(task.priority)}; color: white; padding: 2px 8px; border-radius: 10px; font-size: 0.7rem; text-transform: uppercase;">${task.priority}</span>`;

        li.innerHTML = `
            <div class="task-content">
                <span class="task-text" onclick="toggleComplete(${task.id})" style="cursor:pointer; font-weight:500;">${task.text}</span>
                <div class="task-meta" style="display:flex; gap:10px; margin-top:5px; flex-wrap:wrap; font-size:0.8rem;">
                    ${dueDateDisplay}
                    ${categoryDisplay}
                    ${priorityDisplay}
                </div>
            </div>
            <div class="task-actions" style="display:flex; gap:5px;">
                <button class="edit-btn" onclick="editTask(${task.id})" title="Edit">✏️</button>
                <button class="delete-btn" onclick="deleteTask(${task.id})" title="Delete">🗑️</button>
            </div>
        `;
        taskList.appendChild(li);
    });
}

// Event Listeners
if (taskInput) {
    taskInput.addEventListener("keypress", function(event) {
        if (event.key === "Enter") {
            addTask();
        }
    });
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('editModal');
    if (modal && event.target == modal) {
        closeModal();
    }
}
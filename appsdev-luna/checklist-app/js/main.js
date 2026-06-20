/**
 * Main Application Module
 * Initializes the app and handles event delegation
 */

let taskManager;
let storageManager;
let uiManager;
let currentFilter = 'all';
let undoStack = []; // For undo functionality

/**
 * Initialize the application
 */
function initializeApp() {
    taskManager = new TaskManager();
    storageManager = new StorageManager();
    uiManager = new UIManager();

    // Load tasks from storage
    const savedTasks = storageManager.loadTasks();
    taskManager.loadTasks(savedTasks);

    // Render initial UI
    refreshUI();

    // Setup event listeners
    setupEventListeners();

    console.log('App initialized successfully');
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
    // Form submission for new task
    const taskForm = document.getElementById('taskForm');
    taskForm.addEventListener('submit', handleAddTask);

    // Filter buttons
    const filterButtons = document.querySelectorAll('.btn-filter');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', handleFilterChange);
    });

    // Clear completed button
    const clearCompletedBtn = document.getElementById('clearCompletedBtn');
    if (clearCompletedBtn) {
        clearCompletedBtn.addEventListener('click', handleClearCompleted);
    }

    // Event delegation for task actions
    const taskList = document.getElementById('taskList');
    taskList.addEventListener('click', handleTaskAction);

    // Keyboard support for input
    const taskInput = document.getElementById('taskInput');
    taskInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            taskInput.value = '';
        }
    });
}

/**
 * Handle adding a new task
 * @param {Event} e - Form submit event
 */
function handleAddTask(e) {
    e.preventDefault();

    const taskInput = document.getElementById('taskInput');
    const text = taskInput.value.trim();

    if (!text) {
        taskInput.focus();
        return;
    }

    try {
        // Create new task
        const newTask = taskManager.createTask(text);

        // Save to storage
        saveTasks();

        // Update UI
        refreshUI();

        // Clear input and focus
        taskInput.value = '';
        taskInput.focus();

        // Announce to screen readers
        uiManager.announceToScreenReader(`Task "${text}" added`);
    } catch (error) {
        console.error('Error adding task:', error);
        alert('Failed to add task: ' + error.message);
    }
}

/**
 * Handle task action (checkbox, edit, delete)
 * @param {Event} e - Click event
 */
function handleTaskAction(e) {
    const taskItem = e.target.closest('.task-item');
    if (!taskItem) return;

    const taskId = taskItem.getAttribute('data-task-id');
    const task = taskManager.getTaskById(taskId);
    if (!task) return;

    // Handle checkbox (toggle completion)
    if (e.target.classList.contains('task-checkbox')) {
        handleToggleComplete(taskId, task);
    }
    // Handle delete button
    else if (e.target.closest('.btn-delete')) {
        handleDeleteTask(taskId, task);
    }
    // Handle edit button
    else if (e.target.closest('.btn-edit')) {
        handleEditTask(taskId, task);
    }
}

/**
 * Handle toggling task completion
 * @param {string} taskId - Task ID
 * @param {Object} task - Task object
 */
function handleToggleComplete(taskId, task) {
    try {
        taskManager.updateTask(taskId, {
            completed: !task.completed
        });

        saveTasks();
        refreshUI();

        const status = task.completed ? 'marked incomplete' : 'marked complete';
        uiManager.announceToScreenReader(`Task "${task.text}" ${status}`);
    } catch (error) {
        console.error('Error toggling task:', error);
    }
}

/**
 * Handle deleting a task
 * @param {string} taskId - Task ID
 * @param {Object} task - Task object
 */
function handleDeleteTask(taskId, task) {
    uiManager.showConfirmDialog(
        `Delete "${task.text}"?`,
        () => {
            try {
                // Save to undo stack
                undoStack.push(task);

                // Delete task
                taskManager.deleteTask(taskId);

                // Save to storage
                saveTasks();

                // Remove from UI
                uiManager.removeTaskUI(taskId);

                // Show undo notification
                uiManager.showUndoNotification(
                    'Task deleted',
                    () => handleUndo(task),
                    5000
                );

                // Update counts and clear section
                updateTaskCounts();
                if (taskManager.getCompletedTasks().length === 0) {
                    uiManager.showClearSection(false);
                }

                uiManager.announceToScreenReader('Task deleted');
            } catch (error) {
                console.error('Error deleting task:', error);
            }
        }
    );
}

/**
 * Handle undo delete
 * @param {Object} task - Task to restore
 */
function handleUndo(task) {
    try {
        taskManager.tasks.push(task);
        saveTasks();
        refreshUI();

        uiManager.announceToScreenReader(`Task "${task.text}" restored`);
    } catch (error) {
        console.error('Error undoing delete:', error);
    }
}

/**
 * Handle editing a task
 * @param {string} taskId - Task ID
 * @param {Object} task - Task object
 */
function handleEditTask(taskId, task) {
    const newText = prompt('Edit task:', task.text);

    if (newText === null) return; // User cancelled

    if (!newText.trim()) {
        alert('Task text cannot be empty');
        return;
    }

    try {
        taskManager.updateTask(taskId, {
            text: newText.trim()
        });

        saveTasks();
        refreshUI();

        uiManager.announceToScreenReader(`Task updated to "${newText}"`);
    } catch (error) {
        console.error('Error editing task:', error);
        alert('Failed to edit task: ' + error.message);
    }
}

/**
 * Handle filter change
 * @param {Event} e - Click event
 */
function handleFilterChange(e) {
    const filter = e.target.getAttribute('data-filter');
    if (!filter) return;

    currentFilter = filter;

    // Update UI
    uiManager.updateFilterButtons(filter);
    refreshTaskList();

    // Announce to screen readers
    const filterNames = {
        all: 'all tasks',
        active: 'active tasks',
        completed: 'completed tasks'
    };
    uiManager.announceToScreenReader(`Showing ${filterNames[filter]}`);
}

/**
 * Handle clearing completed tasks
 */
function handleClearCompleted() {
    uiManager.showConfirmDialog(
        'Clear all completed tasks?',
        () => {
            try {
                const completed = taskManager.clearCompleted();
                saveTasks();
                refreshUI();

                uiManager.announceToScreenReader(`${completed.length} completed tasks cleared`);
            } catch (error) {
                console.error('Error clearing completed:', error);
            }
        }
    );
}

/**
 * Refresh entire UI
 */
function refreshUI() {
    refreshTaskList();
    updateTaskCounts();

    const counts = taskManager.getTaskCounts();
    const hasCompleted = counts.completed > 0;
    uiManager.showClearSection(hasCompleted);
}

/**
 * Refresh task list based on current filter
 */
function refreshTaskList() {
    const filteredTasks = taskManager.getTasksByFilter(currentFilter);
    
    // Sort tasks: active first, then completed
    filteredTasks.sort((a, b) => {
        if (a.completed === b.completed) return 0;
        return a.completed ? 1 : -1;
    });

    uiManager.renderTaskList(filteredTasks);
}

/**
 * Update task counts in filter buttons
 */
function updateTaskCounts() {
    const counts = taskManager.getTaskCounts();
    uiManager.updateTaskCounts(counts);
}

/**
 * Save tasks to storage
 */
function saveTasks() {
    const success = storageManager.saveTasks(taskManager.getAllTasks());
    if (!success) {
        console.warn('Failed to save tasks to localStorage');
    }
}

/**
 * Handle page visibility change (for sync with other tabs)
 */
function handleVisibilityChange() {
    if (document.hidden) return;

    // Reload tasks when tab becomes visible
    const savedTasks = storageManager.loadTasks();
    taskManager.loadTasks(savedTasks);
    refreshUI();
}

/**
 * Handle before unload (save if needed)
 */
function handleBeforeUnload(e) {
    saveTasks();
}

/**
 * Handle keyboard shortcuts
 */
function handleKeyboardShortcuts(e) {
    // Ctrl/Cmd + Shift + D: Focus on task input
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'D') {
        e.preventDefault();
        uiManager.focusTaskInput();
    }
}

/**
 * Initialize app on DOM ready
 */
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        initializeApp();

        // Additional event listeners
        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('beforeunload', handleBeforeUnload);
        document.addEventListener('keydown', handleKeyboardShortcuts);
    });
} else {
    initializeApp();

    // Additional event listeners
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('keydown', handleKeyboardShortcuts);
}

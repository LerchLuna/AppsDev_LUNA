/**
 * Task Data Model
 * Manages task creation, updates, deletion, and filtering
 */

class TaskManager {
    /**
     * Initialize task manager
     */
    constructor() {
        this.tasks = [];
    }

    /**
     * Create a new task
     * @param {string} text - Task text
     * @param {string} [dueDate] - Optional due date (YYYY-MM-DD)
     * @returns {Object} - Created task object
     */
    createTask(text, dueDate = null) {
        if (!this.validateInput(text)) {
            throw new Error('Task text cannot be empty or exceed 500 characters');
        }

        const task = {
            id: this.generateId(),
            text: text.trim(),
            completed: false,
            dueDate: dueDate,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        this.tasks.push(task);
        return task;
    }

    /**
     * Update a task
     * @param {string} id - Task ID
     * @param {Object} updates - Object containing properties to update
     * @returns {Object|null} - Updated task or null if not found
     */
    updateTask(id, updates) {
        const task = this.getTaskById(id);
        if (!task) return null;

        if (updates.text !== undefined) {
            if (!this.validateInput(updates.text)) {
                throw new Error('Task text cannot be empty or exceed 500 characters');
            }
            task.text = updates.text.trim();
        }

        if (updates.completed !== undefined) {
            task.completed = Boolean(updates.completed);
        }

        if (updates.dueDate !== undefined) {
            task.dueDate = updates.dueDate;
        }

        task.updatedAt = new Date().toISOString();
        return task;
    }

    /**
     * Delete a task
     * @param {string} id - Task ID
     * @returns {Object|null} - Deleted task or null if not found
     */
    deleteTask(id) {
        const index = this.tasks.findIndex(task => task.id === id);
        if (index === -1) return null;

        const [deletedTask] = this.tasks.splice(index, 1);
        return deletedTask;
    }

    /**
     * Get a task by ID
     * @param {string} id - Task ID
     * @returns {Object|null} - Task object or null if not found
     */
    getTaskById(id) {
        return this.tasks.find(task => task.id === id) || null;
    }

    /**
     * Get all tasks
     * @returns {Array} - All tasks
     */
    getAllTasks() {
        return [...this.tasks];
    }

    /**
     * Get active (incomplete) tasks
     * @returns {Array} - Active tasks
     */
    getActiveTasks() {
        return this.tasks.filter(task => !task.completed);
    }

    /**
     * Get completed tasks
     * @returns {Array} - Completed tasks
     */
    getCompletedTasks() {
        return this.tasks.filter(task => task.completed);
    }

    /**
     * Get tasks by filter type
     * @param {string} filter - Filter type: 'all', 'active', or 'completed'
     * @returns {Array} - Filtered tasks
     */
    getTasksByFilter(filter = 'all') {
        switch (filter) {
            case 'active':
                return this.getActiveTasks();
            case 'completed':
                return this.getCompletedTasks();
            case 'all':
            default:
                return this.getAllTasks();
        }
    }

    /**
     * Get task counts
     * @returns {Object} - Object with all, active, completed counts
     */
    getTaskCounts() {
        return {
            all: this.tasks.length,
            active: this.getActiveTasks().length,
            completed: this.getCompletedTasks().length
        };
    }

    /**
     * Search tasks by text
     * @param {string} query - Search query
     * @returns {Array} - Matching tasks
     */
    searchTasks(query) {
        const lowerQuery = query.toLowerCase();
        return this.tasks.filter(task =>
            task.text.toLowerCase().includes(lowerQuery)
        );
    }

    /**
     * Clear completed tasks
     * @returns {Array} - Deleted completed tasks
     */
    clearCompleted() {
        const completed = this.getCompletedTasks();
        this.tasks = this.getActiveTasks();
        return completed;
    }

    /**
     * Validate task input
     * @param {string} text - Task text
     * @returns {boolean} - True if valid
     */
    validateInput(text) {
        return typeof text === 'string' && text.trim().length > 0 && text.length <= 500;
    }

    /**
     * Generate unique task ID
     * @returns {string} - Unique ID
     */
    generateId() {
        return `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Check if task is overdue
     * @param {Object} task - Task object
     * @returns {boolean} - True if overdue
     */
    isOverdue(task) {
        if (!task.dueDate || task.completed) return false;
        const due = new Date(task.dueDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return due < today;
    }

    /**
     * Check if task is due today
     * @param {Object} task - Task object
     * @returns {boolean} - True if due today
     */
    isDueToday(task) {
        if (!task.dueDate) return false;
        const due = new Date(task.dueDate);
        const today = new Date();
        return due.toDateString() === today.toDateString();
    }

    /**
     * Format date for display
     * @param {string} dateString - ISO date string
     * @returns {string} - Formatted date
     */
    formatDate(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString);
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        if (date.toDateString() === today.toDateString()) {
            return 'Today';
        } else if (date.toDateString() === tomorrow.toDateString()) {
            return 'Tomorrow';
        } else {
            return date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
            });
        }
    }

    /**
     * Load tasks from array (for restoring from storage)
     * @param {Array} tasksArray - Array of task objects
     */
    loadTasks(tasksArray) {
        this.tasks = Array.isArray(tasksArray) ? tasksArray : [];
    }

    /**
     * Clear all tasks
     */
    clearAll() {
        this.tasks = [];
    }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TaskManager;
}

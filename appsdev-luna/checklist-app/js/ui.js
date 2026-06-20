/**
 * UI Module
 * Handles DOM manipulation and task rendering
 */

class UIManager {
    constructor() {
        this.taskList = document.getElementById('taskList');
        this.emptyState = document.getElementById('emptyState');
        this.undoNotification = document.getElementById('undoNotification');
        this.clearSection = document.getElementById('clearSection');
        this.filterButtons = document.querySelectorAll('.btn-filter');
        this.countElements = {
            all: document.getElementById('count-all'),
            active: document.getElementById('count-active'),
            completed: document.getElementById('count-completed')
        };
    }

    /**
     * Render entire task list
     * @param {Array} tasks - Tasks to render
     */
    renderTaskList(tasks) {
        this.clearTaskList();

        if (tasks.length === 0) {
            this.showEmptyState();
            return;
        }

        this.hideEmptyState();
        tasks.forEach(task => this.renderTask(task));
    }

    /**
     * Render a single task item
     * @param {Object} task - Task object
     */
    renderTask(task) {
        const li = this.createTaskElement(task);
        this.taskList.appendChild(li);
    }

    /**
     * Create a task DOM element
     * @param {Object} task - Task object
     * @param {Object} taskManager - TaskManager instance for utility functions
     * @returns {HTMLElement} - Task list item element
     */
    createTaskElement(task, taskManager = null) {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.setAttribute('data-task-id', task.id);
        li.setAttribute('role', 'listitem');

        // Checkbox
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-checkbox';
        checkbox.checked = task.completed;
        checkbox.setAttribute('aria-label', `Toggle task: ${task.text}`);

        // Task content
        const content = document.createElement('div');
        content.className = 'task-content';

        // Task text
        const text = document.createElement('span');
        text.className = 'task-text';
        text.textContent = task.text;

        content.appendChild(text);

        // Task meta (date)
        if (task.dueDate) {
            const meta = document.createElement('div');
            meta.className = 'task-meta';

            const dateSpan = document.createElement('span');
            dateSpan.className = 'task-date';
            if (taskManager && taskManager.isOverdue(task)) {
                dateSpan.classList.add('overdue');
                dateSpan.textContent = `Overdue: ${taskManager.formatDate(task.dueDate)}`;
            } else {
                dateSpan.textContent = taskManager ? taskManager.formatDate(task.dueDate) : new Date(task.dueDate).toLocaleDateString();
            }

            meta.appendChild(dateSpan);
            content.appendChild(meta);
        }

        // Task actions
        const actions = document.createElement('div');
        actions.className = 'task-actions';

        // Edit button
        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'btn btn-edit';
        editBtn.setAttribute('aria-label', `Edit task: ${task.text}`);
        editBtn.innerHTML = this.getIconSVG('edit');

        // Delete button
        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'btn btn-delete';
        deleteBtn.setAttribute('aria-label', `Delete task: ${task.text}`);
        deleteBtn.innerHTML = this.getIconSVG('delete');

        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        // Assemble element
        li.appendChild(checkbox);
        li.appendChild(content);
        li.appendChild(actions);

        return li;
    }

    /**
     * Update a task in the DOM
     * @param {string} taskId - Task ID
     * @param {Object} task - Updated task object
     */
    updateTaskUI(taskId, task, taskManager = null) {
        const element = document.querySelector(`[data-task-id="${taskId}"]`);
        if (!element) return;

        // Update checkbox
        const checkbox = element.querySelector('.task-checkbox');
        checkbox.checked = task.completed;

        // Update text
        const textSpan = element.querySelector('.task-text');
        textSpan.textContent = task.text;

        // Update completed state
        element.classList.toggle('completed', task.completed);

        // Update date if present
        if (task.dueDate) {
            let dateSpan = element.querySelector('.task-date');
            if (!dateSpan) {
                const meta = document.createElement('div');
                meta.className = 'task-meta';
                dateSpan = document.createElement('span');
                dateSpan.className = 'task-date';
                meta.appendChild(dateSpan);
                element.querySelector('.task-content').appendChild(meta);
            }

            if (taskManager && taskManager.isOverdue(task)) {
                dateSpan.classList.add('overdue');
                dateSpan.textContent = `Overdue: ${taskManager.formatDate(task.dueDate)}`;
            } else {
                dateSpan.classList.remove('overdue');
                dateSpan.textContent = taskManager ? taskManager.formatDate(task.dueDate) : new Date(task.dueDate).toLocaleDateString();
            }
        }
    }

    /**
     * Remove a task from the DOM
     * @param {string} taskId - Task ID
     */
    removeTaskUI(taskId) {
        const element = document.querySelector(`[data-task-id="${taskId}"]`);
        if (element) {
            element.style.animation = 'slideOut 250ms cubic-bezier(0.4, 0, 0.2, 1) forwards';
            setTimeout(() => element.remove(), 250);
        }
    }

    /**
     * Clear all tasks from the list
     */
    clearTaskList() {
        while (this.taskList.firstChild) {
            this.taskList.removeChild(this.taskList.firstChild);
        }
    }

    /**
     * Show empty state
     */
    showEmptyState() {
        this.emptyState.classList.remove('hidden');
    }

    /**
     * Hide empty state
     */
    hideEmptyState() {
        this.emptyState.classList.add('hidden');
    }

    /**
     * Update filter button states
     * @param {string} activeFilter - Active filter type
     */
    updateFilterButtons(activeFilter) {
        this.filterButtons.forEach(btn => {
            const isActive = btn.getAttribute('data-filter') === activeFilter;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-pressed', isActive);
        });
    }

    /**
     * Update task counts
     * @param {Object} counts - Count object with all, active, completed
     */
    updateTaskCounts(counts) {
        this.countElements.all.textContent = counts.all;
        this.countElements.active.textContent = counts.active;
        this.countElements.completed.textContent = counts.completed;
    }

    /**
     * Show undo notification
     * @param {string} message - Notification message
     * @param {Function} callback - Callback for undo button
     * @param {number} duration - Duration to show notification (ms)
     */
    showUndoNotification(message = 'Task deleted', callback = null, duration = 5000) {
        const textSpan = this.undoNotification.querySelector('.undo-text');
        const undoBtn = document.getElementById('undoBtn');

        textSpan.textContent = message;
        this.undoNotification.setAttribute('aria-hidden', 'false');

        // Clear previous listeners by cloning
        const newUndoBtn = undoBtn.cloneNode(true);
        undoBtn.parentNode.replaceChild(newUndoBtn, undoBtn);

        if (callback) {
            newUndoBtn.addEventListener('click', () => {
                callback();
                this.hideUndoNotification();
            });
        }

        // Auto hide after duration
        setTimeout(() => this.hideUndoNotification(), duration);
    }

    /**
     * Hide undo notification
     */
    hideUndoNotification() {
        this.undoNotification.setAttribute('aria-hidden', 'true');
    }

    /**
     * Show clear completed button if there are completed tasks
     */
    showClearSection(show = true) {
        this.clearSection.style.display = show ? 'block' : 'none';
    }

    /**
     * Get icon SVG by name
     * @param {string} iconName - Icon name
     * @returns {string} - SVG HTML
     */
    getIconSVG(iconName) {
        const icons = {
            plus: '<svg class="icon icon-plus" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>',
            delete: '<svg class="icon icon-delete" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>',
            checkmark: '<svg class="icon icon-checkmark" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>',
            edit: '<svg class="icon icon-edit" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>'
        };
        return icons[iconName] || '';
    }

    /**
     * Create a confirmation dialog
     * @param {string} message - Confirmation message
     * @param {Function} onConfirm - Callback if confirmed
     * @param {Function} onCancel - Callback if cancelled
     */
    showConfirmDialog(message, onConfirm, onCancel) {
        const confirmed = confirm(message);
        if (confirmed && onConfirm) {
            onConfirm();
        } else if (!confirmed && onCancel) {
            onCancel();
        }
    }

    /**
     * Focus on task input
     */
    focusTaskInput() {
        const input = document.getElementById('taskInput');
        if (input) input.focus();
    }

    /**
     * Get focused element
     * @returns {Element|null} - Currently focused element
     */
    getFocusedElement() {
        return document.activeElement;
    }

    /**
     * Announce to screen readers
     * @param {string} message - Message to announce
     */
    announceToScreenReader(message) {
        const announcement = document.createElement('div');
        announcement.className = 'sr-only';
        announcement.setAttribute('role', 'status');
        announcement.setAttribute('aria-live', 'polite');
        announcement.textContent = message;
        document.body.appendChild(announcement);

        setTimeout(() => announcement.remove(), 1000);
    }
}

// Add CSS for slide out animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOut {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
`;
document.head.appendChild(style);

// Export for use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UIManager;
}

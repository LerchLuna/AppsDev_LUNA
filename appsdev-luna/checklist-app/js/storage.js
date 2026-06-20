/**
 * Storage Module
 * Handles localStorage operations for persistent data storage
 */

class StorageManager {
    constructor() {
        this.storageKey = 'checklist_tasks';
        this.versionKey = 'checklist_version';
        this.currentVersion = 1;
    }

    /**
     * Save tasks to localStorage
     * @param {Array} tasks - Array of task objects
     * @returns {boolean} - True if successful
     */
    saveTasks(tasks) {
        try {
            const data = {
                version: this.currentVersion,
                tasks: tasks,
                savedAt: new Date().toISOString()
            };
            localStorage.setItem(this.storageKey, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Error saving tasks to localStorage:', error);
            if (error.name === 'QuotaExceededError') {
                console.warn('localStorage quota exceeded');
            }
            return false;
        }
    }

    /**
     * Load tasks from localStorage
     * @returns {Array} - Array of task objects or empty array
     */
    loadTasks() {
        try {
            const data = localStorage.getItem(this.storageKey);
            if (!data) return [];

            const parsed = JSON.parse(data);
            
            // Handle data migration if needed
            if (parsed.version !== this.currentVersion) {
                return this.migrateData(parsed);
            }

            return Array.isArray(parsed.tasks) ? parsed.tasks : [];
        } catch (error) {
            console.error('Error loading tasks from localStorage:', error);
            return [];
        }
    }

    /**
     * Clear all tasks from localStorage
     * @returns {boolean} - True if successful
     */
    clearTasks() {
        try {
            localStorage.removeItem(this.storageKey);
            localStorage.removeItem(this.versionKey);
            return true;
        } catch (error) {
            console.error('Error clearing localStorage:', error);
            return false;
        }
    }

    /**
     * Check if localStorage is available
     * @returns {boolean} - True if localStorage is available
     */
    isAvailable() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch {
            return false;
        }
    }

    /**
     * Get storage usage information
     * @returns {Object} - Storage usage stats
     */
    getStorageInfo() {
        try {
            const data = localStorage.getItem(this.storageKey);
            const sizeInBytes = data ? new Blob([data]).size : 0;
            const sizeInKB = (sizeInBytes / 1024).toFixed(2);
            
            return {
                sizeBytes: sizeInBytes,
                sizeKB: parseFloat(sizeInKB),
                available: this.isAvailable()
            };
        } catch (error) {
            console.error('Error getting storage info:', error);
            return {
                sizeBytes: 0,
                sizeKB: 0,
                available: false
            };
        }
    }

    /**
     * Migrate data between versions
     * @param {Object} data - Data to migrate
     * @returns {Array} - Migrated tasks
     */
    migrateData(data) {
        try {
            // Version 0 to 1: Add updatedAt field if missing
            if (data.version === 0 && Array.isArray(data.tasks)) {
                return data.tasks.map(task => ({
                    ...task,
                    updatedAt: task.updatedAt || task.createdAt
                }));
            }
            return Array.isArray(data.tasks) ? data.tasks : [];
        } catch (error) {
            console.error('Error migrating data:', error);
            return [];
        }
    }

    /**
     * Export tasks as JSON
     * @returns {string} - JSON string of tasks
     */
    exportAsJSON() {
        try {
            const tasks = this.loadTasks();
            return JSON.stringify(tasks, null, 2);
        } catch (error) {
            console.error('Error exporting tasks:', error);
            return '[]';
        }
    }

    /**
     * Import tasks from JSON
     * @param {string} jsonString - JSON string of tasks
     * @returns {boolean} - True if successful
     */
    importFromJSON(jsonString) {
        try {
            const tasks = JSON.parse(jsonString);
            if (!Array.isArray(tasks)) {
                throw new Error('Invalid format: expected array of tasks');
            }
            return this.saveTasks(tasks);
        } catch (error) {
            console.error('Error importing tasks:', error);
            return false;
        }
    }

    /**
     * Get last saved timestamp
     * @returns {string|null} - ISO timestamp or null
     */
    getLastSavedTime() {
        try {
            const data = localStorage.getItem(this.storageKey);
            if (!data) return null;
            const parsed = JSON.parse(data);
            return parsed.savedAt || null;
        } catch {
            return null;
        }
    }

    /**
     * Create a backup of current tasks
     * @returns {Object} - Backup data
     */
    createBackup() {
        const backup = {
            timestamp: new Date().toISOString(),
            tasks: this.loadTasks(),
            version: this.currentVersion
        };
        return backup;
    }

    /**
     * Restore from backup
     * @param {Object} backup - Backup object
     * @returns {boolean} - True if successful
     */
    restoreFromBackup(backup) {
        try {
            if (!backup || !Array.isArray(backup.tasks)) {
                throw new Error('Invalid backup format');
            }
            return this.saveTasks(backup.tasks);
        } catch (error) {
            console.error('Error restoring from backup:', error);
            return false;
        }
    }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = StorageManager;
}

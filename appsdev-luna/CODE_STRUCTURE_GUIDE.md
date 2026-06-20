# Code Structure & Architecture Guide for Web Checklist

## Project Architecture

### 1. **HTML Structure** (`index.html`)
- Single-page HTML file with semantic structure
- No CSS/JS in head except critical CSS
- Defer script loading to improve performance
- Use semantic tags: `<header>`, `<main>`, `<section>`, `<article>`

**Key sections:**
```
<header> - App title and controls
<main>
  <section class="filters"> - Filter buttons (All, Active, Completed)
  <section class="input-area"> - Input field and add button
  <section class="task-list"> - UL with task items
<footer> - Optional: task count, credits
```

### 2. **CSS Organization** (`css/styles.css`)
- Use CSS custom properties (variables) for colors, spacing, typography
- Mobile-first responsive design
- No CSS framework (keep it minimal)
- Organize by sections: Reset → Variables → Typography → Layout → Components → Utilities

**CSS Variables to define:**
```css
--primary-color: #2563eb
--bg-color: #ffffff
--text-color: #1f2937
--border-color: #e5e7eb
--spacing-unit: 8px
--font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif
```

### 3. **JavaScript Modules**

#### `js/tasks.js` - Task Data Model
- Store tasks array in memory
- Functions: `addTask()`, `deleteTask()`, `toggleTask()`, `editTask()`, `getTasks()`
- Keep business logic separate from UI

#### `js/storage.js` - Persistence Layer
- Functions: `saveTasks()`, `loadTasks()`, `clearAll()`
- Abstract localStorage implementation
- Handle JSON serialization/deserialization

#### `js/ui.js` - DOM Manipulation
- Functions: `renderTasks()`, `createTaskElement()`, `updateTaskUI()`
- Event delegation setup
- Handle user interactions

#### `js/main.js` - App Entry Point
- Initialize app on page load
- Wire up event listeners
- Call `loadTasks()` and `renderTasks()`
- Handle filter state

### 4. **Event Flow**
```
User Action (click, input)
  ↓
Event Handler in main.js
  ↓
Update Task Model (tasks.js)
  ↓
Save to Storage (storage.js)
  ↓
Re-render UI (ui.js)
```

## File-by-File Breakdown

### `index.html`
- 60-80 lines
- Minimal inline styles (critical path CSS)
- Semantic structure
- No hardcoded content

### `css/styles.css`
- 300-400 lines max
- Mobile styles first, then @media queries
- Component-based approach
- No vendor prefixes needed for modern browsers

### `js/tasks.js`
- 40-50 lines
- Pure functions operating on task array
- Example structure:
  ```js
  const tasks = [];
  function addTask(title) { /* ... */ }
  function deleteTask(id) { /* ... */ }
  ```

### `js/storage.js`
- 30-40 lines
- Wrapper around localStorage
- Handle errors gracefully

### `js/ui.js`
- 80-100 lines
- Template functions for rendering
- Event delegation setup
- DOM query helpers

### `js/main.js`
- 50-70 lines
- App state management
- Event listener registration
- App lifecycle

## Development Best Practices

### Performance
1. **Minimize reflows**: Batch DOM updates
2. **Event delegation**: Single listener on parent, not on each item
3. **CSS optimization**: No unused styles, use CSS over JavaScript for animations
4. **Storage**: Don't save on every keystroke, debounce or batch saves

### Code Quality
1. **Comments**: Explain "why", not "what"
2. **Naming**: Use clear, descriptive names
3. **Functions**: Keep them small (< 30 lines)
4. **Avoid globals**: Use IIFE or modules pattern

### Accessibility
1. ARIA labels for dynamic content
2. Keyboard navigation (Tab, Enter, Delete)
3. Semantic HTML (don't use `<div>` for buttons)
4. Color contrast ratio ≥ 4.5:1

### Testing Checklist
- [ ] Add task
- [ ] Edit task
- [ ] Delete task
- [ ] Mark complete/incomplete
- [ ] Filter by status
- [ ] Persist on refresh
- [ ] Mobile responsive
- [ ] Keyboard navigation
- [ ] No console errors

## Expansion Ideas (Phase 2)
1. Categories/Tags
2. Due dates with notifications
3. Priority levels
4. Recurring tasks
5. Dark mode toggle
6. Export/Import
7. Cloud sync (Firebase, etc.)

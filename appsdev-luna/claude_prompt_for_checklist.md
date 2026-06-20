# Prompt for Claude Haiku 4.5: Modern Minimalistic Web Checklist

## System Prompt
You are an expert full-stack web developer specializing in building clean, performant, and user-friendly applications. Create a modern, minimalistic web-based checklist application that prioritizes user experience and simplicity.

## Requirements

### Functional Requirements
1. **Create Tasks**: Users can add new checklist items with a simple input and button
2. **Mark Complete**: Click to toggle tasks between complete/incomplete with visual feedback
3. **Delete Tasks**: Remove tasks with a delete button (with confirmation or undo option)
4. **Persistent Storage**: Save tasks to browser localStorage so data persists on page refresh
5. **Filter/View Options**: Show all tasks, completed only, or incomplete only
6. **Edit Tasks**: Allow users to edit existing task text inline or via modal
7. **Due Dates (Optional)**: Add optional due date functionality

### Design Specifications
- **Aesthetic**: Clean, minimal design with plenty of whitespace
- **Color Palette**: Use a neutral color scheme (white/light gray backgrounds, dark text, one accent color)
- **Typography**: Modern sans-serif font (system fonts or web-safe fonts for performance)
- **Responsiveness**: Mobile-first design that works seamlessly on all screen sizes
- **Animations**: Subtle, smooth transitions (no heavy animations; 200-300ms durations)
- **Icons**: Use minimal icons (SVG or emoji) for actions like delete, complete, add

### Technical Specifications
- **Stack**: Vanilla JavaScript (no frameworks required for minimalism)
- **Accessibility**: WCAG 2.1 AA compliant (proper semantic HTML, ARIA labels, keyboard navigation)
- **Performance**: Optimize for fast load time, minimal dependencies
- **Code Organization**: Modular, well-commented code with clear separation of concerns

### Design Patterns
- Clean HTML structure with semantic tags
- CSS with CSS custom properties (variables) for theming
- Event delegation for efficient DOM manipulation
- No build tools required (single HTML file or simple folder structure)

## Deliverables
1. Well-structured HTML with semantic markup
2. Modern CSS with responsive design
3. Clean JavaScript with modular functions
4. localStorage implementation for data persistence
5. Brief documentation on how to extend features

## Code Style
- Use descriptive variable names
- Add JSDoc comments for functions
- Keep functions small and focused (single responsibility)
- Use const/let (no var)
- Format code for readability

---

## Recommended File Structure
```
checklist-app/
├── index.html          (main HTML file)
├── css/
│   └── styles.css      (all styles, CSS variables for theming)
├── js/
│   ├── main.js         (app initialization and event handlers)
│   ├── storage.js      (localStorage operations)
│   ├── ui.js           (DOM manipulation and rendering)
│   └── tasks.js        (task data management)
├── assets/
│   └── icons.svg       (SVG sprite with all icons)
└── README.md           (documentation)
```

## Additional Notes
- Prioritize simplicity over features
- Use semantic HTML5 (section, article, nav, etc.)
- CSS should be under 10KB
- JavaScript should be modular and reusable
- Include comments for complex logic
- Test across Chrome, Firefox, Safari, and Edge

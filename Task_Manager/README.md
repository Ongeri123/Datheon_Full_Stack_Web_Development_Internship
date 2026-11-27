# Task Manager

A minimal, responsive productivity app built with vanilla HTML, CSS, and JavaScript. No frameworks, no build tools, no server  just open and use.

---

## Features

-  **Full CRUD** — Create, read, update, and delete tasks
-  **Categories** — Work, Personal, Study, Health, Finance
-  **Due Dates** — Set deadlines; overdue tasks are flagged automatically
-  **Priority Levels** — Low, Medium, High with colour-coded badges
-  **Mark Complete** — Animated checkbox with strikethrough
-  **Live Search** — Instant filter as you type
-  **Status Filters** — Toggle between All, Active, and Completed
-  **Clear Completed** — Bulk-remove finished tasks
-  **Drag & Drop** — Reorder tasks by dragging
-  **localStorage Persistence** — Tasks survive page reloads
-  **Responsive** — Works on desktop and mobile

---

## Project Structure

```
Task_Manager/
├── index.html          # App shell and semantic markup
├── README.md           # Project documentation
├── css/
│   ├── reset.css       # Minimal CSS reset
│   └── styles.css      # Design tokens, layout, components, animations
└── js/
    ├── storage.js      # localStorage wrapper (save / load / clear)
    ├── task.js         # Pure task model — CRUD helpers, no DOM
    ├── ui.js           # DOM renderer, drag-and-drop, task item builder
    └── app.js          # Entry point — wires state, storage, UI, events
```

---

## Running the App


### VS Code Live Server
Right-click `index.html` → **Open with Live Server**

---

## Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 (semantic) | App structure and accessibility |
| CSS3 (custom properties) | Design tokens, layout, animations |
| JavaScript ES6+ | State management, DOM, localStorage |
| localStorage API | Client-side data persistence |
| HTML5 Drag & Drop API | Task reordering |
| CSS Transitions & Keyframes | Completion and removal animations |

---

##  Architecture

The JS is split into four single-responsibility modules loaded in order:

```
storage.js  →  task.js  →  ui.js  →  app.js
(persist)      (model)     (view)     (controller)
```

- **`storage.js`** — Wraps `localStorage` with safe `try/catch` error handling
- **`task.js`** — Pure functions that return new arrays; never mutates state
- **`ui.js`** — Builds DOM nodes, handles drag-drop, delegates click events
- **`app.js`** — Owns the `tasks[]` array, filters, and wires everything together

---

## Accessibility

- Semantic HTML (`header`, `main`, `section`, `ul`, `footer`)
- ARIA roles and labels on interactive controls
- `aria-live="polite"` on the task list for screen reader announcements
- Keyboard support — `Enter` to add/save, `Escape` to close modal

---

## License

Built as part of the **Datheon Full Stack Web Development Internship**.

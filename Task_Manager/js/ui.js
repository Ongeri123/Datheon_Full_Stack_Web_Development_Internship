/**
 * ui.js
 * Renders tasks into the DOM; handles animations and drag-and-drop.
 * Communicates back to app.js via callback functions injected by app.js.
 */

const UI = (() => {
  /* ── DOM refs ─────────────────────────────────────── */
  const taskList      = document.getElementById('taskList');
  const emptyState    = document.getElementById('emptyState');
  const taskCount     = document.getElementById('taskCount');
  const footerInfo    = document.getElementById('footerInfo');

  /* ── Priority badge config ────────────────────────── */
  const PRIORITY_LABEL = { low: 'Low', medium: 'Med', high: 'High' };

  /* ── Drag state ───────────────────────────────────── */
  let dragSrcIndex = null;

  /* ── Helpers ──────────────────────────────────────── */
  const formatDate = (iso) => {
    if (!iso) return '';
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  };

  const isOverdue = (dueDate, completed) => {
    if (!dueDate || completed) return false;
    return new Date(dueDate) < new Date(new Date().toDateString());
  };

  /* ── Build a single task <li> ─────────────────────── */
  const buildTaskItem = (task, index, callbacks) => {
    const li = document.createElement('li');
    li.className = `task-item${task.completed ? ' task-item--done' : ''}`;
    li.dataset.id = task.id;
    li.dataset.index = index;
    li.draggable = true;

    const overdue = isOverdue(task.dueDate, task.completed);

    li.innerHTML = `
      <div class="task-drag-handle" aria-hidden="true">⠿</div>

      <button class="task-check${task.completed ? ' task-check--done' : ''}"
              aria-label="${task.completed ? 'Mark incomplete' : 'Mark complete'}"
              data-action="toggle">
        ${task.completed ? '✓' : ''}
      </button>

      <div class="task-body">
        <span class="task-title">${escapeHtml(task.title)}</span>
        <div class="task-chips">
          <span class="chip chip--category">${escapeHtml(task.category)}</span>
          <span class="chip chip--priority chip--${task.priority}">${PRIORITY_LABEL[task.priority]}</span>
          ${task.dueDate
            ? `<span class="chip ${overdue ? 'chip--overdue' : 'chip--date'}">
                ${overdue ? '⚠ ' : ''}${formatDate(task.dueDate)}
               </span>`
            : ''}
        </div>
      </div>

      <div class="task-actions">
        <button class="icon-btn" aria-label="Edit task" data-action="edit">✏️</button>
        <button class="icon-btn icon-btn--danger" aria-label="Delete task" data-action="delete">🗑️</button>
      </div>
    `;

    /* ── Event delegation on this item ─────────────── */
    li.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;
      if (action === 'toggle') callbacks.onToggle(task.id);
      if (action === 'edit')   callbacks.onEdit(task.id);
      if (action === 'delete') {
        li.classList.add('task-item--removing');
        li.addEventListener('animationend', () => callbacks.onDelete(task.id), { once: true });
      }
    });

    /* ── Drag-and-drop ──────────────────────────────── */
    li.addEventListener('dragstart', (e) => {
      dragSrcIndex = index;
      e.dataTransfer.effectAllowed = 'move';
      li.classList.add('task-item--dragging');
    });
    li.addEventListener('dragend', () => li.classList.remove('task-item--dragging'));
    li.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      li.classList.add('task-item--drag-over');
    });
    li.addEventListener('dragleave', () => li.classList.remove('task-item--drag-over'));
    li.addEventListener('drop', (e) => {
      e.preventDefault();
      li.classList.remove('task-item--drag-over');
      if (dragSrcIndex !== null && dragSrcIndex !== index) {
        callbacks.onReorder(dragSrcIndex, index);
        dragSrcIndex = null;
      }
    });

    return li;
  };

  /* ── Escape HTML to prevent XSS ───────────────────── */
  const escapeHtml = (str) =>
    str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  /* ── Public render ────────────────────────────────── */
  const render = (tasks, callbacks) => {
    taskList.innerHTML = '';

    if (tasks.length === 0) {
      emptyState.hidden = false;
    } else {
      emptyState.hidden = true;
      const frag = document.createDocumentFragment();
      tasks.forEach((task, i) => frag.appendChild(buildTaskItem(task, i, callbacks)));
      taskList.appendChild(frag);
    }

    updateCounts(callbacks.allTasks);
  };

  const updateCounts = (allTasks) => {
    const total     = allTasks.length;
    const active    = allTasks.filter((t) => !t.completed).length;
    const completed = total - active;

    taskCount.textContent = `${total} task${total !== 1 ? 's' : ''}`;
    footerInfo.textContent = `${active} remaining · ${completed} completed`;
  };

  return { render };
})();

/**
 * app.js
 * Entry point — wires up state, storage, UI, and all event listeners.
 */

(() => {
  /* ── State ────────────────────────────────────────── */
  let tasks = Storage.load();

  /* ── Active filters ───────────────────────────────── */
  let statusFilter   = 'all';     // 'all' | 'active' | 'completed'
  let categoryFilter = 'all';
  let searchQuery    = '';

  /* ── DOM refs ─────────────────────────────────────── */
  const taskInput         = document.getElementById('taskInput');
  const categorySelect    = document.getElementById('categorySelect');
  const prioritySelect    = document.getElementById('prioritySelect');
  const dueDateInput      = document.getElementById('dueDateInput');
  const addTaskBtn        = document.getElementById('addTaskBtn');
  const searchInput       = document.getElementById('searchInput');
  const filterTabs        = document.querySelectorAll('.filter-tab');
  const categoryFilterEl  = document.getElementById('categoryFilter');
  const clearCompletedBtn = document.getElementById('clearCompletedBtn');

  /* ── Modal refs ───────────────────────────────────── */
  const modalOverlay  = document.getElementById('modalOverlay');
  const editTaskInput = document.getElementById('editTaskInput');
  const editCategory  = document.getElementById('editCategory');
  const editPriority  = document.getElementById('editPriority');
  const editDueDate   = document.getElementById('editDueDate');
  const saveEditBtn   = document.getElementById('saveEditBtn');
  const cancelEditBtn = document.getElementById('cancelEditBtn');

  let editingId = null;

  /* ── Persist & re-render ──────────────────────────── */
  const commit = () => {
    Storage.save(tasks);
    renderFiltered();
  };

  /* ── Filtering ────────────────────────────────────── */
  const getFiltered = () => {
    return tasks.filter((t) => {
      const matchStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active'    && !t.completed) ||
        (statusFilter === 'completed' &&  t.completed);

      const matchCategory =
        categoryFilter === 'all' || t.category === categoryFilter;

      const matchSearch =
        !searchQuery || t.title.toLowerCase().includes(searchQuery.toLowerCase());

      return matchStatus && matchCategory && matchSearch;
    });
  };

  /* ── Callbacks passed to UI.render ───────────────── */
  const callbacks = {
    get allTasks() { return tasks; },
    onToggle:  (id) => { tasks = Task.toggle(tasks, id);  commit(); },
    onDelete:  (id) => { tasks = Task.remove(tasks, id);  commit(); },
    onEdit:    (id) => openEditModal(id),
    onReorder: (from, to) => {
      /* reorder within the filtered list, then map back to full tasks array */
      const filtered = getFiltered();
      const srcTask  = filtered[from];
      const dstTask  = filtered[to];
      const srcIdx   = tasks.findIndex((t) => t.id === srcTask.id);
      const dstIdx   = tasks.findIndex((t) => t.id === dstTask.id);
      tasks = Task.reorder(tasks, srcIdx, dstIdx);
      commit();
    },
  };

  const renderFiltered = () => UI.render(getFiltered(), callbacks);

  /* ── Add task ─────────────────────────────────────── */
  const addTask = () => {
    const title = taskInput.value.trim();
    if (!title) {
      taskInput.focus();
      taskInput.classList.add('input--error');
      taskInput.addEventListener('input', () => taskInput.classList.remove('input--error'), { once: true });
      return;
    }

    const task = Task.create({
      title,
      category: categorySelect.value,
      priority: prioritySelect.value,
      dueDate:  dueDateInput.value,
    });

    tasks = [task, ...tasks];
    taskInput.value  = '';
    dueDateInput.value = '';
    prioritySelect.value = 'medium';
    commit();
    taskInput.focus();
  };

  /* ── Edit modal ───────────────────────────────────── */
  const openEditModal = (id) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    editingId            = id;
    editTaskInput.value  = task.title;
    editCategory.value   = task.category;
    editPriority.value   = task.priority;
    editDueDate.value    = task.dueDate;
    modalOverlay.hidden  = false;
    editTaskInput.focus();
  };

  const closeEditModal = () => {
    editingId           = null;
    modalOverlay.hidden = true;
  };

  const saveEdit = () => {
    const title = editTaskInput.value.trim();
    if (!title) return;
    tasks = Task.update(tasks, editingId, {
      title,
      category: editCategory.value,
      priority: editPriority.value,
      dueDate:  editDueDate.value,
    });
    closeEditModal();
    commit();
  };

  /* ── Event listeners ──────────────────────────────── */
  addTaskBtn.addEventListener('click', addTask);
  taskInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') addTask(); });

  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderFiltered();
  });

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      filterTabs.forEach((t) => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      statusFilter = tab.dataset.filter;
      renderFiltered();
    });
  });

  categoryFilterEl.addEventListener('change', (e) => {
    categoryFilter = e.target.value;
    renderFiltered();
  });

  clearCompletedBtn.addEventListener('click', () => {
    tasks = Task.clearCompleted(tasks);
    commit();
  });

  saveEditBtn.addEventListener('click', saveEdit);
  cancelEditBtn.addEventListener('click', closeEditModal);
  editTaskInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') saveEdit(); });

  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeEditModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modalOverlay.hidden) closeEditModal();
  });

  /* ── Boot ─────────────────────────────────────────── */
  renderFiltered();
})();

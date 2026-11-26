/**
 * task.js
 * Pure task model — no DOM, no side effects.
 * All mutations return new arrays; state lives in app.js.
 */

const Task = (() => {
  /**
   * @param {string} title
   * @param {string} category
   * @param {string} priority  'low' | 'medium' | 'high'
   * @param {string} dueDate   ISO date string or ''
   * @returns {Object} task object
   */
  const create = ({ title, category = 'Personal', priority = 'medium', dueDate = '' }) => ({
    id: `task_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: title.trim(),
    category,
    priority,
    dueDate,
    completed: false,
    createdAt: new Date().toISOString(),
  });

  const toggle = (tasks, id) =>
    tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));

  const remove = (tasks, id) => tasks.filter((t) => t.id !== id);

  const update = (tasks, id, patch) =>
    tasks.map((t) => (t.id === id ? { ...t, ...patch } : t));

  const reorder = (tasks, fromIndex, toIndex) => {
    const copy = [...tasks];
    const [moved] = copy.splice(fromIndex, 1);
    copy.splice(toIndex, 0, moved);
    return copy;
  };

  const clearCompleted = (tasks) => tasks.filter((t) => !t.completed);

  return { create, toggle, remove, update, reorder, clearCompleted };
})();

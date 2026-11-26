/**
 * storage.js
 * Thin wrapper around localStorage — single responsibility.
 */

const Storage = (() => {
  const KEY = 'taskflow_tasks';

  const save = (tasks) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(tasks));
    } catch (err) {
      console.error('[Storage] Failed to save:', err);
    }
  };

  const load = () => {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (err) {
      console.error('[Storage] Failed to load:', err);
      return [];
    }
  };

  const clear = () => localStorage.removeItem(KEY);

  return { save, load, clear };
})();

/**
 * Checks if a given YYYY-MM-DD date is strictly before today (local midnight).
 * @param {string|null|undefined} dueDate
 * @returns {boolean}
 */
export function isOverdue(dueDate) {
  if (!dueDate) return false;
  
  // Format: YYYY-MM-DD
  const parts = dueDate.split('-');
  if (parts.length !== 3) return false;

  const [year, month, day] = parts.map(Number);
  const targetDate = new Date(year, month - 1, day);
  targetDate.setHours(0, 0, 0, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return targetDate.getTime() < today.getTime();
}

/**
 * Formats a YYYY-MM-DD date into a friendly string (e.g. Today, Tomorrow, Yesterday, or "Nov 24").
 * @param {string|null|undefined} dueDate
 * @returns {string}
 */
export function formatDueDate(dueDate) {
  if (!dueDate) return '';

  const parts = dueDate.split('-');
  if (parts.length !== 3) return dueDate;

  const [year, month, day] = parts.map(Number);
  const targetDate = new Date(year, month - 1, day);
  targetDate.setHours(0, 0, 0, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (targetDate.getTime() === today.getTime()) {
    return 'Today';
  }
  if (targetDate.getTime() === tomorrow.getTime()) {
    return 'Tomorrow';
  }
  if (targetDate.getTime() === yesterday.getTime()) {
    return 'Yesterday';
  }

  const isCurrentYear = targetDate.getFullYear() === today.getFullYear();
  return targetDate.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: isCurrentYear ? undefined : 'numeric',
  });
}

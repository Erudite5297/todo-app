import React from 'react';

export function TaskFooter({ remainingCount, completedCount, onClearCompleted }) {
  return (
    <footer className="mt-5 pt-3.5 border-t border-slate-200/80 dark:border-zinc-800 flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
      <span>
        <strong className="font-semibold text-slate-700 dark:text-zinc-200">
          {remainingCount}
        </strong>{' '}
        {remainingCount === 1 ? 'task' : 'tasks'} remaining
      </span>

      {completedCount > 0 && (
        <button
          type="button"
          onClick={onClearCompleted}
          className="hover:text-rose-600 dark:hover:text-rose-400 underline decoration-slate-300 dark:decoration-zinc-700 underline-offset-4 hover:decoration-rose-400 transition-colors"
        >
          Clear completed ({completedCount})
        </button>
      )}
    </footer>
  );
}

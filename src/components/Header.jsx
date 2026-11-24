import React from 'react';
import { CheckSquare, Moon, Sun } from 'lucide-react';

export function Header({ isDark, onToggleDark, totalCount, completedCount }) {
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <header className="mb-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
            <CheckSquare className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Todo Flow
            </h1>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Stay organized & get things done
            </p>
          </div>
        </div>

        <button
          onClick={onToggleDark}
          type="button"
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          className="p-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white/80 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-700 hover:text-slate-900 dark:hover:text-white transition-all duration-150 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
        >
          {isDark ? (
            <Sun className="w-5 h-5 text-amber-400 hover:rotate-45 transition-transform" />
          ) : (
            <Moon className="w-5 h-5 text-slate-700 hover:-rotate-12 transition-transform" />
          )}
        </button>
      </div>

      {totalCount > 0 && (
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-zinc-800/80">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400 mb-1.5">
            <span>Progress ({completedCount} of {totalCount} completed)</span>
            <span className="font-semibold text-slate-700 dark:text-zinc-200">{percent}%</span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-300 ease-out"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      )}
    </header>
  );
}

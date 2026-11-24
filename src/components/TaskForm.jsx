import React, { useState } from 'react';
import { Plus, Calendar, Flag, X } from 'lucide-react';

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low', color: 'text-emerald-700 dark:text-emerald-400 border-emerald-300 dark:border-emerald-800/60 bg-emerald-50 dark:bg-emerald-950/30' },
  { value: 'medium', label: 'Medium', color: 'text-amber-700 dark:text-amber-400 border-amber-300 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/30' },
  { value: 'high', label: 'High', color: 'text-rose-700 dark:text-rose-400 border-rose-300 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/30' },
];

export function TaskForm({ onAddTask }) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [showOptions, setShowOptions] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    onAddTask({
      title: trimmed,
      priority,
      dueDate: dueDate || null,
    });

    setTitle('');
    setDueDate('');
    setPriority('medium');
    setShowOptions(false);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-slate-50/80 dark:bg-zinc-800/50 border border-slate-200/90 dark:border-zinc-700/80 rounded-xl p-3 sm:p-4 mb-6 shadow-sm transition-all focus-within:border-indigo-400 dark:focus-within:border-indigo-500/80 focus-within:ring-2 focus-within:ring-indigo-500/20"
    >
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to be done?..."
          className="flex-1 bg-transparent px-2 py-1.5 text-sm sm:text-base text-slate-800 dark:text-zinc-100 placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!title.trim()}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 sm:py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs sm:text-sm font-medium shadow-sm shadow-indigo-600/30 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add</span>
        </button>
      </div>

      {/* Expandable options row (Priority & Due Date) */}
      <div className="mt-3 pt-2.5 border-t border-slate-200/70 dark:border-zinc-700/60 flex flex-wrap items-center justify-between gap-2.5 text-xs">
        {/* Priority Selector */}
        <div className="flex items-center gap-1.5">
          <span className="text-slate-500 dark:text-zinc-400 font-medium inline-flex items-center gap-1">
            <Flag className="w-3.5 h-3.5" />
            Priority:
          </span>
          <div className="flex items-center gap-1">
            {PRIORITY_OPTIONS.map((opt) => {
              const isSelected = priority === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPriority(opt.value)}
                  className={`px-2.5 py-1 rounded-md border text-xs font-medium transition-all ${
                    isSelected
                      ? `${opt.color} ring-1 ring-offset-0 ring-current font-semibold shadow-xs`
                      : 'border-slate-200 dark:border-zinc-700 text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-700/60'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Due Date Picker */}
        <div className="flex items-center gap-1.5">
          <label htmlFor="task-due-date" className="text-slate-500 dark:text-zinc-400 font-medium inline-flex items-center gap-1 cursor-pointer">
            <Calendar className="w-3.5 h-3.5" />
            Due:
          </label>
          <div className="relative inline-flex items-center">
            <input
              id="task-due-date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="px-2 py-0.5 rounded-md border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            {dueDate && (
              <button
                type="button"
                onClick={() => setDueDate('')}
                title="Clear due date"
                className="ml-1 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}

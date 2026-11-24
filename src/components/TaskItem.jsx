import React, { useState, useRef, useEffect } from 'react';
import { Check, Trash2, Edit2, Calendar, AlertTriangle } from 'lucide-react';
import { isOverdue, formatDueDate } from '../utils/dateUtils';

const PRIORITY_BADGES = {
  low: {
    label: 'Low',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800/50',
    dot: 'bg-emerald-500',
  },
  medium: {
    label: 'Med',
    className: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800/50',
    dot: 'bg-amber-500',
  },
  high: {
    label: 'High',
    className: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800/50',
    dot: 'bg-rose-500',
  },
};

export function TaskItem({ task, onToggleComplete, onEditTask, onDeleteTask }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const editInputRef = useRef(null);

  const overdue = isOverdue(task.dueDate) && !task.completed;
  const formattedDate = formatDueDate(task.dueDate);
  const priorityInfo = PRIORITY_BADGES[task.priority] || PRIORITY_BADGES.medium;

  useEffect(() => {
    if (isEditing) {
      editInputRef.current?.focus();
      editInputRef.current?.select();
    }
  }, [isEditing]);

  const handleSaveEdit = () => {
    const trimmed = editTitle.trim();
    if (trimmed && trimmed !== task.title) {
      onEditTask(task.id, trimmed);
    } else {
      setEditTitle(task.title);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSaveEdit();
    } else if (e.key === 'Escape') {
      setEditTitle(task.title);
      setIsEditing(false);
    }
  };

  return (
    <li
      className={`group relative flex items-start gap-3 p-3 sm:p-3.5 rounded-xl border transition-all duration-200 animate-fade-in-slide ${
        task.completed
          ? 'bg-slate-50/50 dark:bg-zinc-900/40 border-slate-200/60 dark:border-zinc-800/60 opacity-65'
          : overdue
          ? 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-300/80 dark:border-rose-900/60 shadow-xs'
          : 'bg-white dark:bg-zinc-800/60 border-slate-200/80 dark:border-zinc-700/70 hover:border-slate-300 dark:hover:border-zinc-600 shadow-xs'
      }`}
    >
      {/* Complete Checkbox */}
      <button
        type="button"
        onClick={() => onToggleComplete(task.id)}
        aria-label={task.completed ? "Mark as active" : "Mark as completed"}
        className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center border transition-all shrink-0 ${
          task.completed
            ? 'bg-indigo-600 border-indigo-600 text-white'
            : 'border-slate-300 dark:border-zinc-600 hover:border-indigo-500 dark:hover:border-indigo-400 bg-white dark:bg-zinc-800'
        }`}
      >
        {task.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
      </button>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0">
        {isEditing ? (
          <input
            ref={editInputRef}
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={handleSaveEdit}
            onKeyDown={handleKeyDown}
            className="w-full px-2 py-1 text-sm rounded border border-indigo-400 dark:border-indigo-500 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        ) : (
          <div
            onDoubleClick={() => setIsEditing(true)}
            className="cursor-pointer select-none"
            title="Double-click to edit inline"
          >
            <span
              onDoubleClick={() => setIsEditing(true)}
              className={`text-sm sm:text-base leading-snug break-words block transition-all ${
                task.completed
                  ? 'line-through text-slate-400 dark:text-zinc-500'
                  : 'text-slate-800 dark:text-zinc-100'
              }`}
            >
              {task.title}
            </span>
          </div>
        )}

        {/* Badges Row: Priority & Due Date */}
        <div className="flex flex-wrap items-center gap-2 mt-2">
          {/* Priority Badge */}
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border ${priorityInfo.className}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${priorityInfo.dot}`} />
            {priorityInfo.label}
          </span>

          {/* Due Date / Overdue Badge */}
          {task.dueDate && (
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                task.completed
                  ? 'text-slate-400 dark:text-zinc-500 border-slate-200 dark:border-zinc-800'
                  : overdue
                  ? 'bg-rose-100 text-rose-700 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/70 font-semibold'
                  : 'text-slate-500 dark:text-zinc-400 border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800/40'
              }`}
            >
              {overdue && !task.completed ? (
                <AlertTriangle className="w-3 h-3 text-rose-600 dark:text-rose-400 shrink-0" />
              ) : (
                <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
              )}
              <span>{overdue && !task.completed ? `Overdue (${formattedDate})` : formattedDate}</span>
            </span>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-1 opacity-80 sm:opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
        {!isEditing && (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            title="Edit task"
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 rounded-md hover:bg-slate-100 dark:hover:bg-zinc-700 transition-colors"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
        )}
        <button
          type="button"
          onClick={() => onDeleteTask(task.id)}
          title="Delete task"
          className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-md hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </li>
  );
}

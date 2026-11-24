import React from 'react';
import { TaskItem } from './TaskItem';
import { ClipboardList, CheckCircle2, Search } from 'lucide-react';

export function TaskList({
  tasks,
  filter,
  searchQuery,
  onToggleComplete,
  onEditTask,
  onDeleteTask,
}) {
  if (tasks.length === 0) {
    return (
      <div className="py-12 px-4 text-center">
        {searchQuery ? (
          <div className="flex flex-col items-center justify-center text-slate-400 dark:text-zinc-500">
            <Search className="w-10 h-10 mb-2 stroke-1 opacity-60" />
            <p className="text-sm font-medium text-slate-600 dark:text-zinc-300">
              No tasks match "{searchQuery}"
            </p>
            <p className="text-xs text-slate-400 dark:text-zinc-500 mt-0.5">
              Try a different search keyword
            </p>
          </div>
        ) : filter === 'completed' ? (
          <div className="flex flex-col items-center justify-center text-slate-400 dark:text-zinc-500">
            <CheckCircle2 className="w-10 h-10 mb-2 stroke-1 opacity-60 text-emerald-500" />
            <p className="text-sm font-medium text-slate-600 dark:text-zinc-300">
              No completed tasks yet
            </p>
            <p className="text-xs text-slate-400 dark:text-zinc-500 mt-0.5">
              Check off tasks as you finish them
            </p>
          </div>
        ) : filter === 'active' ? (
          <div className="flex flex-col items-center justify-center text-slate-400 dark:text-zinc-500">
            <CheckCircle2 className="w-10 h-10 mb-2 stroke-1 opacity-60 text-indigo-500" />
            <p className="text-sm font-medium text-slate-600 dark:text-zinc-300">
              All caught up!
            </p>
            <p className="text-xs text-slate-400 dark:text-zinc-500 mt-0.5">
              No active tasks remaining
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-slate-400 dark:text-zinc-500">
            <ClipboardList className="w-10 h-10 mb-2 stroke-1 opacity-60" />
            <p className="text-sm font-medium text-slate-600 dark:text-zinc-300">
              Your task list is empty
            </p>
            <p className="text-xs text-slate-400 dark:text-zinc-500 mt-0.5">
              Add your first task above to get started
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <ul className="space-y-2.5">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggleComplete={onToggleComplete}
          onEditTask={onEditTask}
          onDeleteTask={onDeleteTask}
        />
      ))}
    </ul>
  );
}

import React, { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { TaskForm } from './components/TaskForm';
import { FilterBar } from './components/FilterBar';
import { TaskList } from './components/TaskList';
import { TaskFooter } from './components/TaskFooter';
import { useLocalStorage } from './hooks/useLocalStorage';

function getDefaultTasks() {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const formatDate = (d) => d.toISOString().split('T')[0];

  return [
    {
      id: 'demo-1',
      title: 'Submit quarter financial report',
      completed: false,
      priority: 'high',
      dueDate: formatDate(yesterday), // Overdue!
      createdAt: Date.now() - 86400000,
    },
    {
      id: 'demo-2',
      title: 'Design system review with product team',
      completed: false,
      priority: 'medium',
      dueDate: formatDate(tomorrow),
      createdAt: Date.now() - 3600000,
    },
    {
      id: 'demo-3',
      title: 'Setup development workspace and Vite config',
      completed: true,
      priority: 'low',
      dueDate: formatDate(today),
      createdAt: Date.now() - 7200000,
    },
  ];
}

export function App() {
  const [tasks, setTasks] = useLocalStorage('todo_app_tasks', getDefaultTasks);
  const [isDark, setIsDark] = useLocalStorage('todo_app_theme', false);

  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Sync dark class with document.documentElement
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  const toggleDarkMode = () => {
    setIsDark((prev) => !prev);
  };

  const addTask = ({ title, priority, dueDate }) => {
    const newTask = {
      id: crypto.randomUUID(),
      title,
      completed: false,
      priority: priority || 'medium',
      dueDate: dueDate || null,
      createdAt: Date.now(),
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const toggleComplete = (id) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const editTask = (id, newTitle) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, title: newTitle } : t))
    );
  };

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const clearCompleted = () => {
    setTasks((prev) => prev.filter((t) => !t.completed));
  };

  const counts = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const active = total - completed;
    return { all: total, active, completed };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      // Status filter
      if (filter === 'active' && task.completed) return false;
      if (filter === 'completed' && !task.completed) return false;

      // Text search filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        return task.title.toLowerCase().includes(query);
      }

      return true;
    });
  }, [tasks, filter, searchQuery]);

  return (
    <div className="min-h-screen bg-slate-100/80 dark:bg-zinc-950 text-slate-800 dark:text-zinc-100 transition-colors duration-200 py-6 sm:py-12 px-3 sm:px-4 flex flex-col items-center justify-start">
      <main className="w-full max-w-[640px] bg-white dark:bg-zinc-900 rounded-2xl shadow-lg shadow-slate-200/60 dark:shadow-black/50 border border-slate-200/90 dark:border-zinc-800 p-4 sm:p-7">
        <Header
          isDark={isDark}
          onToggleDark={toggleDarkMode}
          totalCount={counts.all}
          completedCount={counts.completed}
        />

        <TaskForm onAddTask={addTask} />

        <FilterBar
          currentFilter={filter}
          onFilterChange={setFilter}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          counts={counts}
        />

        <TaskList
          tasks={filteredTasks}
          filter={filter}
          searchQuery={searchQuery}
          onToggleComplete={toggleComplete}
          onEditTask={editTask}
          onDeleteTask={deleteTask}
        />

        <TaskFooter
          remainingCount={counts.active}
          completedCount={counts.completed}
          onClearCompleted={clearCompleted}
        />
      </main>

      <footer className="mt-6 text-center text-xs text-slate-400 dark:text-zinc-500">
        <p>Double-click task text to edit inline • Press Enter to save</p>
      </footer>
    </div>
  );
}

export default App;

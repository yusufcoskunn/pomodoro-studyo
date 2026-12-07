import { useCallback, useMemo, useRef, useState } from 'react';
import { LIMITS, type TaskItem } from '../types/studio';
import { clampNumber } from '../utils/storage';

function createTaskId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function useTasks(initialTasks: TaskItem[], initialActiveTaskId: string | null) {
  const [tasks, setTasks] = useState<TaskItem[]>(initialTasks);
  const tasksRef = useRef(tasks);
  tasksRef.current = tasks;

  const [activeTaskId, setActiveTaskId] = useState<string | null>(() => {
    if (!initialActiveTaskId) return null;
    const match = initialTasks.find((t) => t.id === initialActiveTaskId && !t.completed);
    return match ? match.id : null;
  });

  const addTask = useCallback((title: string, estimatedPomodoros: number) => {
    const trimmed = title.trim();
    if (!trimmed) return;

    const newTask: TaskItem = {
      id: createTaskId(),
      title: trimmed,
      estimatedPomodoros: clampNumber(
        estimatedPomodoros,
        LIMITS.estimatedPomodoros.min,
        LIMITS.estimatedPomodoros.max,
      ),
      completedPomodoros: 0,
      completed: false,
      createdAt: Date.now(),
    };

    setTasks((prev) => [...prev, newTask]);
    setActiveTaskId((currentActive) => currentActive ?? newTask.id);
  }, []);

  const toggleTask = useCallback((id: string) => {
    const target = tasksRef.current.find((t) => t.id === id);
    if (!target) return;
    const nextCompleted = !target.completed;
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, completed: nextCompleted } : task)),
    );
    if (nextCompleted) {
      setActiveTaskId((currentActive) => (currentActive === id ? null : currentActive));
    }
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
    setActiveTaskId((currentActive) => (currentActive === id ? null : currentActive));
  }, []);

  const setActiveTask = useCallback((id: string | null) => {
    if (id === null) {
      setActiveTaskId(null);
      return;
    }
    const target = tasksRef.current.find((t) => t.id === id && !t.completed);
    if (target) {
      setActiveTaskId(target.id);
    }
  }, []);

  const adjustEstimate = useCallback((id: string, delta: number) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              estimatedPomodoros: clampNumber(
                task.estimatedPomodoros + delta,
                LIMITS.estimatedPomodoros.min,
                LIMITS.estimatedPomodoros.max,
              ),
            }
          : task,
      ),
    );
  }, []);

  const incrementActiveTaskPomodoro = useCallback(() => {
    if (!activeTaskId) return;
    setTasks((prev) =>
      prev.map((task) =>
        task.id === activeTaskId && !task.completed
          ? { ...task, completedPomodoros: task.completedPomodoros + 1 }
          : task,
      ),
    );
  }, [activeTaskId]);

  const clearCompleted = useCallback(() => {
    setTasks((prev) => prev.filter((task) => !task.completed));
  }, []);

  const activeTask = useMemo(
    () => tasks.find((t) => t.id === activeTaskId && !t.completed) ?? null,
    [tasks, activeTaskId],
  );

  const completedCount = useMemo(
    () => tasks.reduce((acc, task) => acc + (task.completed ? 1 : 0), 0),
    [tasks],
  );

  return {
    tasks,
    activeTaskId,
    activeTask,
    completedCount,
    addTask,
    toggleTask,
    deleteTask,
    setActiveTask,
    adjustEstimate,
    incrementActiveTaskPomodoro,
    clearCompleted,
  };
}

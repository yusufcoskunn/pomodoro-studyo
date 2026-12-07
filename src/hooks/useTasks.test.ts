import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useTasks } from './useTasks';

describe('useTasks', () => {
  it('adds trimmed tasks with clamped estimates and rejects empty titles', () => {
    const { result } = renderHook(() => useTasks([], null));

    act(() => {
      result.current.addTask('   ', 2);
    });
    expect(result.current.tasks).toHaveLength(0);

    act(() => {
      result.current.addTask('  API testlerini yaz  ', 25);
    });
    expect(result.current.tasks).toHaveLength(1);
    expect(result.current.tasks[0].title).toBe('API testlerini yaz');
    expect(result.current.tasks[0].estimatedPomodoros).toBe(12);
    expect(result.current.activeTaskId).toBe(result.current.tasks[0].id);
  });

  it('increments active task completedPomodoros and clears activeTaskId on complete or delete (Review Focus #4)', () => {
    const { result } = renderHook(() => useTasks([], null));

    act(() => {
      result.current.addTask('Görev A', 3);
      result.current.addTask('Görev B', 2);
    });

    const taskA = result.current.tasks[0];
    const taskB = result.current.tasks[1];

    act(() => {
      result.current.setActiveTask(taskA.id);
      result.current.incrementActiveTaskPomodoro();
    });
    expect(result.current.tasks.find((t) => t.id === taskA.id)?.completedPomodoros).toBe(1);

    // Completing active task clears activeTaskId
    act(() => {
      result.current.toggleTask(taskA.id);
    });
    expect(result.current.activeTaskId).toBeNull();
    expect(result.current.completedCount).toBe(1);

    // Deleting active task clears activeTaskId
    act(() => {
      result.current.setActiveTask(taskB.id);
    });
    expect(result.current.activeTaskId).toBe(taskB.id);

    act(() => {
      result.current.deleteTask(taskB.id);
    });
    expect(result.current.activeTaskId).toBeNull();

    // Clearing completed removes taskA
    act(() => {
      result.current.clearCompleted();
    });
    expect(result.current.tasks).toHaveLength(0);
  });

  it('adjusts task estimate within 1..12 bounds', () => {
    const { result } = renderHook(() => useTasks([], null));
    act(() => {
      result.current.addTask('Not çıkar', 1);
    });
    const id = result.current.tasks[0].id;

    act(() => {
      result.current.adjustEstimate(id, -1);
    });
    expect(result.current.tasks[0].estimatedPomodoros).toBe(1);

    act(() => {
      result.current.adjustEstimate(id, 3);
    });
    expect(result.current.tasks[0].estimatedPomodoros).toBe(4);
  });
});

import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { STORAGE_KEY } from './types/studio';

describe('App integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('guards single-key shortcuts inside inputs and modal, and orders Esc priority (Review Focus #3)', async () => {
    const user = userEvent.setup();
    render(<App />);

    const input = screen.getByPlaceholderText(/Yeni bir odak görevi ekle/i);
    await user.click(input);
    // Typing 'm', 'r', 'z', space inside input must NOT start timer or toggle zen/mute
    await user.type(input, 'zm r');
    expect(screen.getByRole('button', { name: /Başlat/i })).toBeInTheDocument();
    expect(screen.getByLabelText('Ortam Sesi Mikseri')).toBeInTheDocument();

    // Blur input and press Space -> starts timer
    input.blur();
    fireEvent.keyDown(window, { key: ' ', code: 'Space' });
    expect(screen.getByRole('button', { name: /Duraklat/i })).toBeInTheDocument();

    // Press Z -> toggles Zen Mode (hides mixer & task list)
    fireEvent.keyDown(window, { key: 'z' });
    expect(screen.queryByLabelText('Ortam Sesi Mikseri')).not.toBeInTheDocument();

    // Open Settings modal while in Zen Mode
    await user.click(screen.getByRole('button', { name: /Ayarlar/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    // Pressing 'z' while modal is open must be ignored
    fireEvent.keyDown(window, { key: 'z' });
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    // First Esc closes modal (still in Zen Mode)
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Ortam Sesi Mikseri')).not.toBeInTheDocument();

    // Second Esc exits Zen Mode
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.getByLabelText('Ortam Sesi Mikseri')).toBeInTheDocument();
  });

  it('credits dailyStats and active task when a focus session finishes naturally and persists state', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-07T14:00:00.000Z'));

    // Seed a 1-minute focus setting + 1 active task
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        settings: {
          focusMinutes: 1,
          shortBreakMinutes: 5,
          longBreakMinutes: 15,
          longBreakInterval: 4,
          autoStartNext: false,
          soundEnabled: false,
        },
        tasks: [
          {
            id: 'task-1',
            title: 'Algoritma çalış',
            estimatedPomodoros: 3,
            completedPomodoros: 0,
            completed: false,
            createdAt: 1,
          },
        ],
        activeTaskId: 'task-1',
        dailyStats: { date: '2026-12-07', completedSessions: 0, focusedMinutes: 0 },
      }),
    );

    render(<App />);
    expect(screen.getByText('01:00')).toBeInTheDocument();
    expect(screen.getByText('0 oturum')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Başlat/i }));

    act(() => {
      vi.advanceTimersByTime(60_500);
    });

    expect(screen.getByText('1 oturum')).toBeInTheDocument();
    expect(screen.getByText('1 dk')).toBeInTheDocument();
    // Active task badge updates to 1/3
    expect(screen.getAllByText('1/3').length).toBeGreaterThanOrEqual(1);

    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}');
    expect(saved.dailyStats.completedSessions).toBe(1);
    expect(saved.tasks[0].completedPomodoros).toBe(1);
  });
});

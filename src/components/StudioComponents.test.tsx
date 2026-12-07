import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_MIXER_STATE, DEFAULT_SETTINGS, type TaskItem } from '../types/studio';
import { AmbientMixer } from './AmbientMixer';
import { SettingsModal } from './SettingsModal';
import { StudioHeader } from './StudioHeader';
import { TaskList } from './TaskList';
import { TimerStage } from './TimerStage';

describe('Studio UI components', () => {
  it('renders StudioHeader with daily summary and fires settings/zen callbacks', async () => {
    const user = userEvent.setup();
    const onOpenSettings = vi.fn();
    const onToggleZen = vi.fn();

    render(
      <StudioHeader
        phase="focus"
        isRunning={false}
        dailyStats={{ date: '2026-12-07', completedSessions: 2, focusedMinutes: 50 }}
        isZenMode={false}
        onOpenSettings={onOpenSettings}
        onToggleZen={onToggleZen}
      />,
    );

    expect(screen.getByText(/2 oturum/i)).toBeInTheDocument();
    expect(screen.getByText(/50 dk/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Ayarlar/i }));
    expect(onOpenSettings).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /Zen Modu/i }));
    expect(onToggleZen).toHaveBeenCalledTimes(1);
  });

  it('renders TimerStage readout, active task, phase tabs, and transport actions', async () => {
    const user = userEvent.setup();
    const onSelectPhase = vi.fn();
    const onToggle = vi.fn();
    const onReset = vi.fn();
    const onSkip = vi.fn();

    const activeTask: TaskItem = {
      id: 't1',
      title: 'API testlerini yaz',
      estimatedPomodoros: 4,
      completedPomodoros: 1,
      completed: false,
      createdAt: 1,
    };

    render(
      <TimerStage
        phase="focus"
        isRunning={false}
        remainingMs={25 * 60_000}
        progress={0}
        cycleFocusCount={1}
        longBreakInterval={4}
        activeTask={activeTask}
        isZenMode={false}
        onSelectPhase={onSelectPhase}
        onToggle={onToggle}
        onReset={onReset}
        onSkip={onSkip}
      />,
    );

    expect(screen.getByText('25:00')).toBeInTheDocument();
    expect(screen.getByText('API testlerini yaz')).toBeInTheDocument();
    expect(screen.getByText('1/4')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Kısa Mola' }));
    expect(onSelectPhase).toHaveBeenCalledWith('shortBreak');

    await user.click(screen.getByRole('button', { name: /Başlat/i }));
    expect(onToggle).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /Sıfırla/i }));
    expect(onReset).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /Atla/i }));
    expect(onSkip).toHaveBeenCalledTimes(1);
  });

  it('renders AmbientMixer presets, master mute, and 3 accessible channel sliders', async () => {
    const user = userEvent.setup();
    const onApplyPreset = vi.fn();
    const onToggleMasterMute = vi.fn();
    const onToggleChannel = vi.fn();

    render(
      <AmbientMixer
        mixer={DEFAULT_MIXER_STATE}
        isAudioActive={false}
        onSetMasterVolume={vi.fn()}
        onToggleMasterMute={onToggleMasterMute}
        onSetChannelVolume={vi.fn()}
        onToggleChannel={onToggleChannel}
        onApplyPreset={onApplyPreset}
      />,
    );

    expect(screen.getByLabelText(/Yağmur ses seviyesi/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Kafe ses seviyesi/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Beyaz Gürültü ses seviyesi/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Yağmurlu Gece/i }));
    expect(onApplyPreset).toHaveBeenCalledWith('rainyNight');

    await user.click(screen.getByRole('button', { name: /Ana sesi kapat/i }));
    expect(onToggleMasterMute).toHaveBeenCalledTimes(1);
  });

  it('renders TaskList creation, active selection, and conditional clearCompleted', async () => {
    const user = userEvent.setup();
    const onAddTask = vi.fn();
    const onSetActiveTask = vi.fn();
    const onClearCompleted = vi.fn();

    const tasks: TaskItem[] = [
      {
        id: 't1',
        title: 'Komponent testleri',
        estimatedPomodoros: 2,
        completedPomodoros: 0,
        completed: false,
        createdAt: 1,
      },
      {
        id: 't2',
        title: 'Tasarım onayı',
        estimatedPomodoros: 1,
        completedPomodoros: 1,
        completed: true,
        createdAt: 2,
      },
    ];

    render(
      <TaskList
        tasks={tasks}
        activeTaskId={null}
        completedCount={1}
        onAddTask={onAddTask}
        onToggleTask={vi.fn()}
        onDeleteTask={vi.fn()}
        onSetActiveTask={onSetActiveTask}
        onAdjustEstimate={vi.fn()}
        onClearCompleted={onClearCompleted}
      />,
    );

    const input = screen.getByPlaceholderText(/Yeni bir odak görevi ekle/i);
    await user.type(input, 'Refaktör yap');
    await user.click(screen.getByRole('button', { name: /^Ekle$/i }));
    expect(onAddTask).toHaveBeenCalledWith('Refaktör yap', 1);

    await user.click(screen.getByText('Komponent testleri'));
    expect(onSetActiveTask).toHaveBeenCalledWith('t1');

    await user.click(screen.getByRole('button', { name: /Tamamlananları temizle/i }));
    expect(onClearCompleted).toHaveBeenCalledTimes(1);
  });

  it('renders SettingsModal dialog when open and closes on close button', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const onChange = vi.fn();

    render(
      <SettingsModal
        isOpen={true}
        settings={DEFAULT_SETTINGS}
        onChange={onChange}
        onClose={onClose}
      />,
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');

    await user.click(screen.getByRole('switch', { name: /Sonraki faza otomatik geç/i }));
    expect(onChange).toHaveBeenCalledWith({ ...DEFAULT_SETTINGS, autoStartNext: true });

    await user.click(screen.getByRole('button', { name: /Ayarları kapat/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('allows multi-digit typing in SettingsModal without eager clamping and clamps on blur', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <SettingsModal
        isOpen={true}
        settings={DEFAULT_SETTINGS}
        onChange={onChange}
        onClose={vi.fn()}
      />,
    );

    const longBreakInput = screen.getByLabelText(/Uzun Mola \(dk\)/i);
    await user.clear(longBreakInput);
    await user.type(longBreakInput, '20');
    expect(longBreakInput).toHaveValue(20);
    expect(onChange).toHaveBeenLastCalledWith({ ...DEFAULT_SETTINGS, longBreakMinutes: 20 });

    // Typing below min (2) and blurring clamps cleanly to 5
    await user.clear(longBreakInput);
    await user.type(longBreakInput, '2');
    await user.tab();
    expect(longBreakInput).toHaveValue(5);
    expect(onChange).toHaveBeenLastCalledWith({ ...DEFAULT_SETTINGS, longBreakMinutes: 5 });
  });
});

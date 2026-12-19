import { afterEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { OurTimeline } from './StonyTimeline';
import { readMemoryProgress } from '@/lib/stonyMemory';

afterEach(() => { cleanup(); localStorage.clear(); vi.useRealTimers(); });

it('locks letters, unlocks after the matching chapter and turns pages', () => {
  render(<OurTimeline/>);
  fireEvent.click(screen.getByRole('button', { name: 'Open the letter vault' }));
  expect(screen.getByRole('button', { name: /SEALED \/ L01/ })).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: 'BACK TO STORY' }));
  fireEvent.click(screen.getByRole('button', { name: /^Civil War$/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Open the letter vault' }));
  fireEvent.click(screen.getByRole('button', { name: 'The Apology I Never Sent' }));
  expect(screen.getByText('Steve,')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
  expect(screen.getByText(/I rewrote this six times/)).toBeInTheDocument();
});

it('gates hidden commands and retains the chapter on return', () => {
  const view = render(<OurTimeline cue={{ action: 'bonus', target: 'teach me to dance', serial: 1 }}/>);
  expect(screen.getByRole('status')).toHaveTextContent('has not reached');
  view.rerender(<OurTimeline cue={{ action: 'chapter', target: 'ch04', serial: 2 }}/>);
  view.rerender(<OurTimeline cue={{ action: 'bonus', target: 'teach me to dance', serial: 3 }}/>);
  expect(screen.getByRole('heading', { name: 'The Dance We Owed Each Other' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Next dance step' }));
  expect(screen.getByRole('status')).toHaveTextContent('RIGHT');
  fireEvent.click(screen.getByRole('button', { name: 'BACK TO STORY' }));
  expect(screen.getByRole('heading', { name: 'Avengers Tower' })).toBeInTheDocument();
  expect(readMemoryProgress().unlockedBonuses).toContain('teach me to dance');
});

it('never autoplays farewell and only speaks after explicit consent', () => {
  const speak = vi.fn();
  render(<OurTimeline cue={{ action: 'last', serial: 1 }} onSpeak={speak}/>);
  expect(speak).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'STAY IN SILENCE' }));
  expect(speak).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'PLAY HIS MESSAGE' }));
  expect(speak).toHaveBeenCalledOnce();
  expect(speak.mock.calls[0][0]).toContain('Please keep living');
});

it('keeps both ending routes functional without erasing progress', () => {
  const command = vi.fn();
  render(<OurTimeline cue={{ action: 'chapter', target: 'ch12', serial: 1 }} onCommand={command}/>);
  fireEvent.click(screen.getByRole('button', { name: 'KEEP LIVING' }));
  expect(command).toHaveBeenCalledWith('back to stony');
  fireEvent.click(screen.getByRole('button', { name: 'REPLAY OUR STORY' }));
  expect(screen.getByRole('heading', { name: 'First Contact' })).toBeInTheDocument();
  expect(readMemoryProgress().visitedChapterIds).toContain('ch12');
});

it('resumes after remount and resets chapters, letters and bonuses on confirmation', () => {
  const view = render(<OurTimeline/>);
  fireEvent.click(screen.getByRole('button', { name: /^Ring$/ }));
  view.unmount();
  render(<OurTimeline/>);
  expect(screen.getByRole('heading', { name: 'Ring' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Reset AU Progress' }));
  fireEvent.click(screen.getByRole('button', { name: 'Confirm reset' }));
  expect(screen.getByRole('heading', { name: 'First Contact' })).toBeInTheDocument();
  expect(readMemoryProgress().unlockedLetters).toEqual([]);
  expect(readMemoryProgress().unlockedBonuses).toEqual([]);
});

it('pauses and resumes the remaining chapter duration', () => {
  vi.useFakeTimers();
  render(<OurTimeline/>);
  fireEvent.click(screen.getByRole('button', { name: 'Play all' }));
  act(() => vi.advanceTimersByTime(30000));
  fireEvent.click(screen.getByRole('button', { name: 'Pause reel' }));
  act(() => vi.advanceTimersByTime(75000));
  expect(screen.getByRole('heading', { name: 'First Contact' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Play all' }));
  act(() => vi.advanceTimersByTime(44000));
  expect(screen.getByRole('heading', { name: 'First Contact' })).toBeInTheDocument();
  act(() => vi.advanceTimersByTime(1000));
  expect(screen.getByRole('heading', { name: 'New York' })).toBeInTheDocument();
});

it.each(['button', 'command'])('restarts the full chapter duration when replaying during playback by %s', method => {
  vi.useFakeTimers();
  const view = render(<OurTimeline/>);
  fireEvent.click(screen.getByRole('button', { name: 'Play all' }));
  act(() => vi.advanceTimersByTime(30000));
  if (method === 'button') fireEvent.click(screen.getByRole('button', { name: /^Replay$/ }));
  else view.rerender(<OurTimeline cue={{ action: 'replay', serial: 1 }}/>);
  act(() => vi.advanceTimersByTime(74000));
  expect(screen.getByRole('heading', { name: 'First Contact' })).toBeInTheDocument();
  act(() => vi.advanceTimersByTime(1000));
  expect(screen.getByRole('heading', { name: 'New York' })).toBeInTheDocument();
});

it('stops narration when opening the letter vault', () => {
  const stop = vi.fn(); const speak = vi.fn();
  render(<OurTimeline cue={{ action: 'last', serial: 1 }} onStop={stop} onSpeak={speak}/>);
  fireEvent.click(screen.getByRole('button', { name: 'PLAY HIS MESSAGE' }));
  expect(speak).toHaveBeenCalledOnce();
  stop.mockClear();
  fireEvent.click(screen.getByRole('button', { name: 'Open the letter vault' }));
  expect(stop).toHaveBeenCalledOnce();
  expect(screen.getByRole('heading', { name: 'Tony’s sealed letters' })).toBeInTheDocument();
});

it('starts again at chapter one when play is commanded at the final chapter', () => {
  const view = render(<OurTimeline cue={{ action: 'chapter', target: 'ch12', serial: 1 }}/>);
  view.rerender(<OurTimeline cue={{ action: 'play', serial: 2 }}/>);
  expect(screen.getByRole('heading', { name: 'First Contact' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Pause reel' })).toBeInTheDocument();
});
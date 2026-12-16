import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { OurTimeline } from './StonyTimeline';
import { storyChapters } from '@/lib/stonyTimeline';

afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('STONY movie-grounded diary', () => {
  it('shows approved stills only and leaves chapters without stills text-only', () => {
    const { container } = render(<OurTimeline />);
    for (const chapter of storyChapters) {
      fireEvent.click(screen.getByRole('button', { name: chapter.title }));
      expect(screen.getByRole('heading', { name: chapter.title })).toBeInTheDocument();
      const still = container.querySelector('.film-screen img');
      if (chapter.image) expect(still).toHaveAttribute('src', chapter.image);
      else expect(still).toBeNull();
      expect(container.querySelector('.film-screen svg')).toBeNull();
    }
  });

  it('removes failed stills without replacing them with artwork', () => {
    const { container } = render(<OurTimeline />);
    fireEvent.error(screen.getByRole('img', { name: storyChapters[0].imageAlt }));
    expect(container.querySelector('.film-screen img')).toBeNull();
    expect(container.querySelector('.film-screen svg')).toBeNull();
    expect(screen.getByRole('heading', { name: 'First Contact' })).toBeInTheDocument();
  });

  it('keeps romantic diary and AU-only chapters out of canon view', () => {
    render(<OurTimeline />);
    fireEvent.click(screen.getByRole('button', { name: 'Read the diary page' }));
    expect(screen.getByText(storyChapters[0].diary)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'CANON TIMELINE' }));
    expect(screen.queryByText(storyChapters[0].diary)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'The First Time' })).not.toBeInTheDocument();
    expect(screen.getByText(storyChapters[0].movieEvent!)).toBeInTheDocument();
    expect(screen.queryByText(storyChapters[0].story)).not.toBeInTheDocument();
  });

  it('requires visiting confession and Civil War before opening the private draft', () => {
    render(<OurTimeline />);
    fireEvent.click(screen.getByRole('button', { name: 'Letters Never Sent' }));
    expect(screen.getByRole('button', { name: 'I NEVER STOPPED' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'The First Time' }));
    fireEvent.click(screen.getByRole('button', { name: 'Civil War' }));
    fireEvent.click(screen.getByRole('button', { name: 'Letters Never Sent' }));
    expect(screen.getByRole('button', { name: 'I NEVER STOPPED' })).toBeEnabled();
  });

  it('handles serialised navigation, ring and last-message cues and stops at the end', () => {
    vi.useFakeTimers();
    const view = render(<OurTimeline />);
    view.rerender(<OurTimeline cue={{ action: 'next', serial: 1 }} />);
    expect(screen.getByRole('heading', { name: 'New York' })).toBeInTheDocument();
    view.rerender(<OurTimeline cue={{ action: 'ring', serial: 2 }} />);
    expect(screen.getByRole('heading', { name: 'Ring' })).toBeInTheDocument();
    view.rerender(<OurTimeline cue={{ action: 'last', serial: 3 }} />);
    expect(screen.getByRole('heading', { name: 'The Last Light' })).toBeInTheDocument();
    view.rerender(<OurTimeline cue={{ action: 'play', serial: 4 }} />);
    act(() => vi.advanceTimersByTime(10000));
    expect(screen.getByRole('heading', { name: 'For Steve, Always' })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(6500));
    expect(screen.getByRole('button', { name: 'Play all' })).toBeInTheDocument();
  });
});
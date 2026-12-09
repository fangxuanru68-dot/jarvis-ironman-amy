import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { LettersNeverSent, OurTimeline, ProposalProtocol, ShieldDiagnostics } from './StonyHiddenArchives';
import { proposalAccepted, proposalOpening, proposalRetry, proposalSpeeches, unsentLetters } from '@/lib/stonyArchives';

afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('STONY hidden archive interactions', () => {
  it('advances the memory reel and stops advancing when paused', () => {
    vi.useFakeTimers();
    render(<OurTimeline />);
    fireEvent.click(screen.getByRole('button', { name: 'Play all' }));
    act(() => vi.advanceTimersByTime(6500));
    expect(screen.getByRole('heading', { name: 'Avengers Tower' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Pause reel' }));
    act(() => vi.advanceTimersByTime(6500));
    expect(screen.getByRole('heading', { name: 'Avengers Tower' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'AU / PRIVATE TIMELINE' }));
    expect(screen.getByRole('heading', { name: 'The first quiet conversation' })).toBeInTheDocument();
  });

  it('shows the requested 99.8% simulated integrity at the shield surface', () => {
    render(<ShieldDiagnostics />);
    fireEvent.click(screen.getByRole('button', { name: 'Inspect shield surface' }));
    expect(screen.getByRole('status')).toHaveTextContent('Structural integrity: 99.8%');
    fireEvent.click(screen.getByRole('button', { name: 'Close diagnostic' }));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('reveals a selected letter progressively and restarts reading after completion', () => {
    vi.useFakeTimers();
    render(<LettersNeverSent />);
    fireEvent.click(screen.getByRole('button', { name: 'Unlock drawer' }));
    fireEvent.click(screen.getByRole('button', { name: /After New York/ }));
    act(() => vi.advanceTimersByTime(1600));
    expect(document.querySelectorAll('.letter-line')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Reveal full letter' }));
    expect(document.querySelectorAll('.letter-line')).toHaveLength(unsentLetters[0].lines.length);
    fireEvent.click(screen.getByRole('button', { name: 'Read again' }));
    expect(document.querySelectorAll('.letter-line')).toHaveLength(0);
    act(() => vi.advanceTimersByTime(1600));
    expect(document.querySelectorAll('.letter-line')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Archive this' }));
    expect(screen.queryByRole('button', { name: 'Read again' })).not.toBeInTheDocument();
  });

  it('speaks the proposal, retry and acceptance through the STONY voice callback', () => {
    vi.useFakeTimers();
    const onSpeak = vi.fn(); const onStop = vi.fn();
    const view = render(<ProposalProtocol onSpeak={onSpeak} onStop={onStop} />);
    act(() => vi.advanceTimersByTime(1600));
    expect(onSpeak).toHaveBeenCalledWith(`${proposalOpening} ${proposalSpeeches[0]}`);
    fireEvent.click(screen.getByRole('button', { name: 'ASK AGAIN, BUT BETTER' }));
    expect(onSpeak).toHaveBeenCalledWith(proposalRetry);
    expect(screen.getByRole('button', { name: 'YES' })).toBeDisabled();
    act(() => vi.advanceTimersByTime(3500));
    expect(onSpeak).toHaveBeenCalledWith(proposalSpeeches[1]);
    fireEvent.click(screen.getByRole('button', { name: 'YES' }));
    expect(onSpeak).toHaveBeenLastCalledWith(`${proposalAccepted} Don’t make me repeat the speech. I barely survived it once.`);
    view.unmount();
    expect(onStop).toHaveBeenCalledOnce();
  });

  it('cancels a pending proposal when leaving before the compartment opens', () => {
    vi.useFakeTimers();
    const onSpeak = vi.fn(); const onStop = vi.fn();
    const view = render(<ProposalProtocol onSpeak={onSpeak} onStop={onStop} />);
    view.unmount();
    act(() => vi.advanceTimersByTime(5000));
    expect(onSpeak).not.toHaveBeenCalled();
    expect(onStop).toHaveBeenCalledOnce();
  });
});
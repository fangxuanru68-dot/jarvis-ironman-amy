import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Props = {
  playing: boolean; first: boolean; last: boolean; subtitles: boolean; notes: boolean; sound: boolean; canonOnly: boolean;
  onPrevious: () => void; onNext: () => void; onPlay: () => void; onReplay: () => void;
  onSubtitles: () => void; onNotes: () => void; onSound: () => void; onHome: () => void; onExit: () => void;
};

export default function ArchiveControls(props: Props) {
  return <div className="archive-controls memory-transport" aria-label="Archive controls">
    <Button variant="ghost" size="icon" aria-label="Previous memory" disabled={props.first} onClick={props.onPrevious}><ChevronLeft /></Button>
    <Button variant="outline" onClick={props.onPlay}>{props.playing ? <Pause /> : <Play />}{props.playing ? 'Pause reel' : 'Play all'}</Button>
    <Button variant="ghost" size="icon" aria-label="Next memory" disabled={props.last} onClick={props.onNext}><ChevronRight /></Button>
    <Button variant="ghost" onClick={props.onReplay}><RotateCcw />Replay</Button>
    <Button variant="ghost" aria-pressed={props.subtitles} onClick={props.onSubtitles}>Subtitles</Button>
    {!props.canonOnly && <Button variant="ghost" aria-pressed={props.notes} onClick={props.onNotes}>Tony’s notes</Button>}
    <Button variant="ghost" aria-pressed={props.sound} onClick={props.onSound}>{props.sound ? <Volume2 /> : <VolumeX />}Projector sound</Button>
    <Button variant="ghost" onClick={props.onHome}>Return to STONY</Button>
    <Button variant="ghost" onClick={props.onExit}>MODE END</Button>
  </div>;
}

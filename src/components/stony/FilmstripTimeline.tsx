import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { StoryChapter } from '@/lib/stonyTimeline';

type Props = { frames: StoryChapter[]; currentId: string; visited: string[]; onSelect: (chapter: StoryChapter) => void };

export default function FilmstripTimeline({ frames, currentId, visited, onSelect }: Props) {
  return <nav className="timeline-markers memory-filmstrip" aria-label="Memory chapters">
    {frames.map(frame => {
      const number = Number(frame.sourceId.slice(2));
      const selected = frame.id === currentId;
      return <Button variant="ghost" key={frame.id} aria-label={frame.title} aria-pressed={selected} onClick={() => onSelect(frame)}>
        <span>{String(number).padStart(2, '0')} / {frame.year}</span><span>{frame.title}</span>
        <small>{visited.includes(frame.sourceId) ? <><Check size={9} /> VISITED</> : frame.status}</small>
      </Button>;
    })}
  </nav>;
}

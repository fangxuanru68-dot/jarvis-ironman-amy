import { FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { StoryChapter } from '@/lib/stonyTimeline';

type Props = { chapter: StoryChapter; detail: boolean; onDetail: () => void };

export default function TonyNotesPanel({ chapter, detail, onDetail }: Props) {
  return <aside className="memory-diary" aria-label="Tony's Private Notes">
    <div><span className="stony-label">TONY’S PRIVATE NOTE / ORIGINAL AU WRITING</span><span className="stony-label">{chapter.year}</span></div>
    <p className="stony-handwriting">“{chapter.note}”</p>
    <Button variant="ghost" aria-expanded={detail} onClick={onDetail}><FileText />{detail ? 'Close diary page' : 'Read the diary page'}</Button>
    {detail && <div className="memory-diary-page"><p>{chapter.diary}</p><span>— T.</span></div>}
    <div className="memory-steve-reply"><span className="stony-label">STEVE’S RESPONSE / AU</span><p>“{chapter.steveReply}”</p></div>
  </aside>;
}

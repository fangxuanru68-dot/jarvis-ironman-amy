import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { storyChapters, type StoryChapter } from '@/lib/stonyTimeline';

type Props = {
  chapter: StoryChapter; canonOnly: boolean; subtitles: boolean; choice: string;
  choiceContent: string; onChoice: (choice: string) => void;
};

function MemoryArtwork({ chapter }: { chapter: StoryChapter }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [chapter.image]);
  if (!chapter.image || failed) return null;
  return <div className="memory-artwork-wrap">
    <img className="memory-still" src={chapter.image} alt={chapter.imageAlt || `${chapter.title} original story illustration`} onError={() => setFailed(true)} />
    {chapter.imageKind === 'original' && <span className="memory-original-label">ORIGINAL ARTWORK / NOT A FILM STILL</span>}
  </div>;
}

export default function MemoryScene({ chapter, canonOnly, subtitles, choice, choiceContent, onChoice }: Props) {
  const number = storyChapters.indexOf(chapter) + 1;
  return <div className="memory-screen-column">
    <div className="film-screen" key={chapter.id}>
      <div className="memory-frame-top"><span>{canonOnly ? 'CANON EVENT' : chapter.status}</span><span>CH {String(number).padStart(2, '0')} / 12</span></div>
      <MemoryArtwork chapter={chapter} />
      <div className="film-caption"><span className="stony-label">{chapter.film || 'PRIVATE MEMORY / ORIGINAL AU'}</span><h3>{chapter.title}</h3>{!canonOnly && <span className="memory-relationship">{chapter.relationship}</span>}
        {subtitles && <>
          {chapter.movieEvent && <><p className="memory-source-label">ON SCREEN / CANON</p><p>{chapter.movieEvent}</p></>}
          {!canonOnly && <><p className="memory-source-label">{chapter.movieEvent ? 'BETWEEN THE FRAMES / AU' : 'ORIGINAL AU SCENE'}</p><p>{chapter.story}</p></>}
        </>}
      </div>
    </div>
    {!canonOnly && <div className="memory-interactions" aria-label={`${chapter.title} interactions`}>
      {chapter.choices.map(option => <Button key={option} variant="outline" aria-pressed={choice === option} onClick={() => onChoice(option)}>{option}</Button>)}
    </div>}
    {!canonOnly && choiceContent && <div className="memory-choice-result" role="status"><span className="stony-label">ARCHIVE INTERACTION / ORIGINAL AU</span><p>{choiceContent}</p></div>}
  </div>;
}

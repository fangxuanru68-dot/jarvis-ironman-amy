import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, FileText, Play, Pause, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { storyChapters, moveMemoryIndex, type MemoryCue, type StoryChapter } from '@/lib/stonyTimeline';
import './stony-archives.css';

type Props = { cue?: MemoryCue; onCommand?: (text: string) => void; onSpeak?: (text: string) => void; onStop?: () => void };
function Projector({ playing }: { playing: boolean }) {
  return <svg className={`memory-projector ${playing ? 'is-playing' : ''}`} viewBox="0 0 180 220" role="img" aria-label={playing ? 'Projector playing' : 'Projector paused'}>
    {[48, 132].map(x => <g className="memory-reel" key={x} style={{ transformOrigin: `${x}px 50px` }}><circle cx={x} cy="50" r="39" /><circle cx={x} cy="50" r="6" />{[0, 72, 144, 216, 288].map(angle => <circle key={angle} cx={x} cy="27" r="10" transform={`rotate(${angle} ${x} 50)`} />)}</g>)}
    <path d="M43 92H137V168H43ZM137 108L163 100V148L137 140M63 168L48 207M117 168L132 207M30 210H150" /><circle cx="83" cy="126" r="21" /><circle cx="83" cy="126" r="10" /><path d="M62 154H119M49 98L31 82M126 98L146 82" />
  </svg>;
}
function MemoryArtwork({ chapter }: { chapter: StoryChapter }) {
  const [failed, setFailed] = useState(false);
  if (!chapter.image || failed) return null;
  return <div className="memory-artwork-wrap"><img className="memory-still" src={chapter.image} alt={chapter.imageAlt || chapter.title} onError={() => setFailed(true)} />{chapter.imageKind === 'original' && <span className="memory-original-label">ORIGINAL ARTWORK / NOT A FILM STILL</span>}</div>;
}
export function OurTimeline({ cue, onCommand, onSpeak, onStop }: Props) {
  const [canonOnly, setCanonOnly] = useState(false);
  const [index, setIndex] = useState(0); const [playing, setPlaying] = useState(false);
  const [notes, setNotes] = useState(true); const [subtitles, setSubtitles] = useState(true);
  const [detail, setDetail] = useState(false); const [visited, setVisited] = useState<string[]>([]);
  const [sound, setSound] = useState(false);
  const frames = canonOnly ? storyChapters.filter(f => f.status !== 'AU MEMORY') : storyChapters;
  const chapter = frames[index] || frames[0];
  const stop = useRef(onStop); stop.current = onStop;
  useEffect(() => () => stop.current?.(), []);
  useEffect(() => { setDetail(false); setVisited(v => v.includes(chapter.id) ? v : [...v, chapter.id]); }, [chapter.id]);
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      if (index === frames.length - 1) setPlaying(false);
      else setIndex(i => moveMemoryIndex(i, 'next', frames.length));
    }, chapter.id === 'last-light' ? 10000 : 6500);
    return () => clearTimeout(timer);
  }, [playing, index, frames.length, chapter.id]);
  useEffect(() => {
    if (!sound || !playing) return;
    let context: AudioContext | undefined;
    try {
      context = new AudioContext();
      const tone = context.createOscillator(); const gain = context.createGain();
      tone.type = 'triangle'; tone.frequency.value = 48; gain.gain.value = .008;
      tone.connect(gain); gain.connect(context.destination); tone.start();
      void context.resume().catch(() => setSound(false));
    } catch { setSound(false); }
    return () => { void context?.close().catch(() => {}); };
  }, [sound, playing]);
  useEffect(() => {
    if (!cue) return;
    stop.current?.();
    if (cue.action === 'play') { setPlaying(true); }
    else if (cue.action === 'pause') setPlaying(false);
    else if (cue.action === 'note') setNotes(true);
    else if (cue.action === 'next' || cue.action === 'previous') { setIndex(i => moveMemoryIndex(i, cue.action as 'next' | 'previous', frames.length)); setPlaying(false); }
    else { setCanonOnly(false); setIndex(storyChapters.findIndex(c => c.id === (cue.action === 'ring' ? 'ring' : 'last-light'))); setPlaying(false); }
  }, [cue]);
  const select = (i: number) => { setIndex(i); setPlaying(false); stop.current?.(); };
  const collection = (canon: boolean) => { setCanonOnly(canon); setIndex(0); setPlaying(false); stop.current?.(); };
  const isEnd = chapter.id === 'always';
  return <section className={`our-timeline memory-room memory-${chapter.scene} ${playing ? 'memory-playing' : ''} ${isEnd ? 'memory-ended' : ''}`} aria-label="Our Timeline">
    <div className="archive-title"><div><p className="stony-label">A.E. STARK / PRIVATE PROJECTOR LOG</p><h2>The Life We Had</h2><p className="stony-handwriting memory-dedication">For Steve. No audience required.</p></div><span className="memory-edition">ROMANTIC<br />ALTERNATE UNIVERSE</span></div>
    <p className="memory-disclaimer">Film events are real story references. The romance, diaries and Steve staying in the present are original AU fiction—not MCU canon. In the films, Tony’s family is Pepper and Morgan; Steve’s ending is with Peggy.</p>
    <div className="archive-tabs"><Button variant="ghost" aria-pressed={!canonOnly} onClick={() => collection(false)}>AU / PRIVATE TIMELINE</Button><Button variant="ghost" aria-pressed={canonOnly} onClick={() => collection(true)}>CANON TIMELINE</Button></div>
    <div className="memory-projection"><div className="memory-machine"><Projector playing={playing} /><span className="stony-label">{playing ? 'REEL RUNNING' : isEnd ? 'REEL COMPLETE' : 'TRANSPORT / PAUSED'}</span><strong>{chapter.year}</strong><span className="memory-beam" /></div>
      <div className="film-screen" key={chapter.id}><div className="memory-frame-top"><span>{canonOnly ? 'CANON EVENT' : chapter.status}</span><span>CH {String(storyChapters.indexOf(chapter) + 1).padStart(2, '0')} / 12</span></div><MemoryArtwork chapter={chapter} /><div className="film-caption"><span className="stony-label">{chapter.film || 'PRIVATE MEMORY / ORIGINAL AU'}</span><h3>{chapter.title}</h3><span className="memory-relationship">{chapter.relationship}</span>{subtitles && <><p className="memory-source-label">{chapter.movieEvent ? 'ON SCREEN' : 'ORIGINAL AU SCENE'}</p><p>{chapter.movieEvent || chapter.story}</p>{!canonOnly && chapter.movieEvent && <><p className="memory-source-label">BETWEEN THE FRAMES / AU</p><p>{chapter.story}</p></>}</>}</div></div>
    </div>
    {chapter.id === 'civil-war' && <p className="memory-damage" role="status">ARCHIVE DAMAGED / SOME MEMORIES WERE NEVER RECORDED</p>}
    {!canonOnly && notes && <article className="memory-diary"><div><span className="stony-label">TONY’S PRIVATE NOTE / ORIGINAL AU WRITING</span><span className="stony-label">{chapter.year} • NOT FOR PUBLICATION</span></div><p className="stony-handwriting">“{chapter.note}”</p><Button variant="ghost" aria-expanded={detail} onClick={() => setDetail(!detail)}><FileText />{detail ? 'Close diary page' : 'Read the diary page'}</Button>{detail && <div className="memory-diary-page"><p>{chapter.diary}</p><span>— T.</span></div>}</article>}
    {!canonOnly && <div className="memory-interactions">
      {chapter.id === 'first-contact' && <Button variant="outline" onClick={() => setDetail(!detail)}>Open not_a_mission_report.txt</Button>}
      {chapter.id === 'first-time' && <Button variant="outline" onClick={() => { setNotes(true); setDetail(true); }}>Read the confession</Button>}
      {chapter.id === 'tower' && <Button variant="outline" onClick={() => { setNotes(true); setDetail(!detail); }}>{detail ? 'Back to the party' : 'After everyone went home'}</Button>}
      {chapter.id === 'unsent' && <><Button variant="outline" onClick={() => onCommand?.("what didn't you tell me")}>Open his letters</Button><Button variant="ghost" disabled={!visited.includes('civil-war') || !visited.includes('first-time')} onClick={() => { setNotes(true); setDetail(true); }}>I NEVER STOPPED</Button><span className="stony-label">PRIVATE DRAFT / VISIT THE CONFESSION AND CIVIL WAR FIRST</span></>}
      {chapter.id === 'silence' && <Button variant="outline" onClick={() => { setNotes(true); setDetail(true); }}>Fill the silence</Button>}
      {chapter.id === 'shield-returned' && <Button variant="outline" onClick={() => { setNotes(true); setDetail(true); }}>Return the shield</Button>}
      {chapter.id === 'shield-returned' && detail && <p role="status">TRUST RESTORED / NOT EVERYTHING REPAIRED. A BEGINNING.</p>}
      {chapter.id === 'ring' && <><p className="stony-handwriting">An unasked question. An unfinished future.</p><Button variant="outline" onClick={() => onCommand?.('ring')}>Open the what-if proposal</Button></>}
      {chapter.id === 'last-light' && <Button variant="outline" onClick={() => { setPlaying(false); setNotes(true); setDetail(true); onSpeak?.(chapter.diary); }}>One last message</Button>}
      {isEnd && <div className="archive-controls"><Button variant="outline" onClick={() => { select(0); setPlaying(true); }}>Rewatch</Button><Button variant="outline" onClick={() => onCommand?.("what didn't you tell me")}>Read his letters</Button><Button variant="ghost" onClick={() => onCommand?.('back to stony')}>Close archive</Button></div>}
    </div>}
    <nav className="timeline-markers memory-filmstrip" aria-label="Memory chapters">{frames.map((f, i) => <Button variant="ghost" key={f.id} aria-label={f.title} aria-pressed={i === index} onClick={() => select(i)}><span>{String(storyChapters.indexOf(f) + 1).padStart(2, '0')} / {f.year}</span><span>{f.title}</span><small>{f.status}</small></Button>)}</nav>
    <div className="archive-controls"><Button variant="ghost" size="icon" aria-label="Previous memory" disabled={index === 0} onClick={() => select(moveMemoryIndex(index, 'previous', frames.length))}><ChevronLeft /></Button><Button variant="outline" onClick={() => { if (index === frames.length - 1) setIndex(0); setPlaying(!playing); }}>{playing ? <Pause /> : <Play />}{playing ? 'Pause reel' : 'Play all'}</Button><Button variant="ghost" size="icon" aria-label="Next memory" disabled={index === frames.length - 1} onClick={() => select(moveMemoryIndex(index, 'next', frames.length))}><ChevronRight /></Button><Button variant="ghost" aria-pressed={subtitles} onClick={() => setSubtitles(!subtitles)}>Subtitles</Button>{!canonOnly && <Button variant="ghost" aria-pressed={notes} onClick={() => setNotes(!notes)}>Tony’s notes</Button>}<Button variant="ghost" aria-pressed={sound} onClick={() => setSound(!sound)}>{sound ? <Volume2 /> : <VolumeX />}Projector sound</Button><Button variant="ghost" onClick={() => onCommand?.('back to stony')}>Return to STONY</Button></div>
    <p className="stony-label">TEXT OR VOICE: PAUSE MEMORY / NEXT MEMORY / TONY’S NOTE / SHOW THE RING / PLAY THE LAST MESSAGE</p>
  </section>;
}

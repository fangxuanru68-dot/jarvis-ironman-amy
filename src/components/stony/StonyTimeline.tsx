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
  if (chapter.image && !failed) return <img className="memory-still" src={chapter.image} alt={chapter.imageAlt || chapter.title} onError={() => setFailed(true)} />;
  const scene = chapter.scene;
  return <div className={`memory-artwork artwork-${scene}`}><svg viewBox="0 0 800 420" role="img" aria-label={`Original archival illustration: ${chapter.title}`}>
    <defs><radialGradient id={`light-${chapter.id}`}><stop stopColor="currentColor" stopOpacity=".18" /><stop offset="1" stopColor="currentColor" stopOpacity="0" /></radialGradient></defs>
    <ellipse cx="400" cy="220" rx="340" ry="190" fill={`url(#light-${chapter.id})`} />
    <g className="memory-art-lines">
      {(scene === 'meeting' || scene === 'party' || scene === 'workshop' || scene === 'home') && <>
        <path d="M70 345H730M95 345V80H705V345M115 100H340V270H115ZM470 100H685V270H470ZM115 190H340M227 100V270M470 190H685M575 100V270" />
        <path d="M250 312H550M285 312V360M515 312V360M354 302V281H382V302M425 302V281H453V302M382 285H389V297H382" />
        <circle cx="240" cy="183" r="24" /><path d="M218 207Q195 260 212 304M260 207Q288 245 273 304M218 242L290 288" />
        <circle cx="558" cy="177" r="26" /><path d="M536 205Q505 250 523 304M580 205Q604 250 590 304M538 242L472 288" />
        {scene === 'workshop' && <><path d="M365 245V178H435V245ZM375 190H425M375 205H415M375 220H425M310 95L350 150L330 225" /><circle cx="240" cy="240" r="10" /></>}
        {(scene === 'party' || scene === 'home') && <><path d="M390 255V125M352 155L370 110H411L428 155ZM373 255H410" /><circle cx="642" cy="306" r="25" /><circle cx="642" cy="306" r="5" /></>}
      </>}
      {scene === 'city' && <><path d="M60 350V200H120V350M145 350V130H215V350M252 350V220H300V350M490 350V180H550V350M600 350V95H680V350M605 95L640 40L675 95" /><circle cx="370" cy="230" r="35" /><path d="M345 261L310 325L342 356M395 259L430 325L410 356M345 280L295 262M395 280L455 258" /><circle cx="297" cy="262" r="25" /><circle cx="457" cy="257" r="10" /></>}
      {(scene === 'fracture' || scene === 'shield') && <><circle cx="285" cy="220" r="104" /><circle cx="285" cy="220" r="80" /><circle cx="285" cy="220" r="57" /><path d="M285 185L295 210H322L300 227L309 253L285 237L262 253L270 227L248 210H275Z" /><path d="M500 116L570 145L597 220L560 310H455L423 220L447 145Z" /><circle cx="510" cy="225" r="24" />{scene === 'fracture' ? <path className="memory-crack" d="M406 30L376 107L412 158L375 223L417 285L382 390" /> : <path d="M375 285Q400 252 434 286M369 290L390 310L412 298L433 312L452 285" />}</>}
      {scene === 'letters' && <><path d="M180 115H555V315H180ZM180 115L365 250L555 115M180 315L300 220M555 315L430 220M260 76H600V278" /><circle cx="365" cy="253" r="24" /><path d="M350 252L365 237L380 252L365 268ZM620 95L585 340M585 340L605 320" /></>}
      {scene === 'ring' && <><path d="M245 295L400 250L555 295V350L400 393L245 350ZM245 295L400 340L555 295M245 295V155L400 112L555 155V295" /><ellipse cx="400" cy="212" rx="42" ry="52" /><ellipse cx="400" cy="212" rx="32" ry="42" /><path d="M378 160L389 140H411L422 160L400 180ZM378 160H422" /></>}
      {scene === 'reactor' && <>{[105, 86, 64, 36].map(r => <circle cx="400" cy="210" r={r} key={r} />)}{Array.from({length: 12}, (_, i) => <path key={i} d="M388 91H412V125H388Z" transform={`rotate(${i * 30} 400 210)`} />)}<path d="M230 350Q400 380 570 350M260 360L235 320M540 360L565 320" /></>}
    </g>
    {scene === 'silence' && <text x="400" y="215" textAnchor="middle" className="memory-silence-year">2018 — 2023</text>}
    <path className="memory-art-rule" d="M50 382H750" />
  </svg><span className="stony-label">{failed ? 'STILL UNAVAILABLE / ' : ''}ORIGINAL ILLUSTRATION • NOT FILM FOOTAGE</span></div>;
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

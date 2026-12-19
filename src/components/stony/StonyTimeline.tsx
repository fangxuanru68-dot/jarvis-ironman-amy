import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { storyChapters, moveMemoryIndex, type MemoryCue } from '@/lib/stonyTimeline';
import { readMemoryProgress, writeMemoryProgress, markChapterVisited, markBonusUnlocked, bonusUnlocked, emptyMemoryProgress } from '@/lib/stonyMemory';
import bonusData from '@/data/stony/easter_eggs.json';
import letters from '@/data/stony/letters.json';
import VintageProjector from './VintageProjector';
import MemoryScene from './MemoryScene';
import TonyNotesPanel from './TonyNotesPanel';
import FilmstripTimeline from './FilmstripTimeline';
import ArchiveControls from './ArchiveControls';
import ArchiveProgress from './ArchiveProgress';
import { LetterVault, HiddenSceneOverlay, ProposalInteraction } from './MemoryArchiveExtras';
import './stony-archives.css';

type Props = { cue?: MemoryCue; onCommand?: (text: string) => void; onSpeak?: (text: string) => void; onStop?: () => void };
export function OurTimeline({ cue, onCommand, onSpeak, onStop }: Props) {
  const [progress, setProgress] = useState(readMemoryProgress);
  const [canonOnly, setCanonOnly] = useState(false);
  const [index, setIndex] = useState(() => Math.max(0, storyChapters.findIndex(item => item.sourceId === progress.lastChapterId)));
  const [playing, setPlaying] = useState(false); const [notes, setNotes] = useState(true); const [detail, setDetail] = useState(false);
  const [replaySerial, setReplaySerial] = useState(0);
  const lastReplay = useRef(0);
  const [choice, setChoice] = useState(''); const [choiceContent, setChoiceContent] = useState('');
  const [view, setView] = useState<'story' | 'letters' | 'proposal' | 'bonus'>('story'); const [bonus, setBonus] = useState('');
  const [saveFailed, setSaveFailed] = useState(false);
  const frames = canonOnly ? storyChapters.filter(item => item.status !== 'AU MEMORY') : storyChapters;
  const chapter = frames[index] || frames[0];
  const stop = useRef(onStop); stop.current = onStop;
  const elapsed = useRef(0); const current = useRef(chapter.id);
  useEffect(() => () => stop.current?.(), []);
  useEffect(() => {
    stop.current?.();
    setDetail(false); setChoice(''); setChoiceContent(''); elapsed.current = 0; current.current = chapter.id;
    if (!canonOnly) setProgress(old => markChapterVisited(old, chapter.sourceId));
  }, [chapter.id, canonOnly]);
  useEffect(() => { setSaveFailed(!writeMemoryProgress(progress)); }, [progress]);
  useEffect(() => {
    if (lastReplay.current !== replaySerial) { elapsed.current = 0; lastReplay.current = replaySerial; }
    if (!playing || view !== 'story') return;
    const start = Date.now(); const id = chapter.id;
    const timer = setTimeout(() => { elapsed.current = 0; if (index === frames.length - 1 || chapter.id === 'last-light') setPlaying(false); else setIndex(i => i + 1); }, Math.max(0, chapter.durationSec * 1000 - elapsed.current));
    return () => { clearTimeout(timer); if (current.current === id) elapsed.current += Date.now() - start; };
  }, [playing, view, chapter.id, index, frames.length, replaySerial]);
  useEffect(() => {
    if (!progress.settings.sound || !playing || view !== 'story') return;
    let context: AudioContext | undefined;
    try { context = new AudioContext(); const tone = context.createOscillator(); const gain = context.createGain(); tone.type = 'triangle'; tone.frequency.value = 48; gain.gain.value = .008; tone.connect(gain); gain.connect(context.destination); tone.start(); void context.resume().catch(() => {}); } catch { /* Audio remains optional. */ }
    return () => { void context?.close().catch(() => {}); };
  }, [progress.settings.sound, playing, view]);
  const select = (i: number) => { setIndex(i); setPlaying(false); setView('story'); stop.current?.(); };
  const go = (sourceId: string) => { setCanonOnly(false); select(Math.max(0, storyChapters.findIndex(item => item.sourceId === sourceId))); };
  const collection = (canon: boolean) => { setCanonOnly(canon); select(0); };
  const back = () => { setView('story'); stop.current?.(); };
  const replay = () => { back(); setReplaySerial(serial => serial + 1); setPlaying(true); };
  const openBonus = (trigger: string) => {
    setPlaying(false); stop.current?.(); setBonus(trigger); setView('bonus');
    const egg = bonusData.find(item => item.trigger === trigger);
    if (egg && bonusUnlocked(progress, egg.unlock)) setProgress(old => markBonusUnlocked(old, trigger));
  };
  const choose = (option: string) => {
    setPlaying(false); stop.current?.(); setChoice(option);
    if (/REPLAY OUR STORY/.test(option)) { go('ch01'); setPlaying(true); return; }
    if (option === 'KEEP LIVING') { onCommand?.('back to stony'); return; }
    if (/OPEN LETTER|OPEN THE UNSENT DRAFT/.test(option)) { setView('letters'); return; }
    if (/OPEN THE BOX|READ THE UNSENT VOW/.test(option)) { setView('proposal'); return; }
    if (option === 'PLAY HIS MESSAGE') { const text = letters.find(item => item.id === 'l04')!.text; setChoiceContent(text); onSpeak?.(text); return; }
    if (/STAY IN SILENCE|SKIP/.test(option)) { setChoiceContent('The reel holds quietly. No voice will play.'); return; }
    setChoiceContent(/STEVE|CONVERSATION|APOLOGY/.test(option) ? chapter.steveReply : /FILE|VOW|KISS/.test(option) ? chapter.diary : chapter.note);
  };
  useEffect(() => {
    if (!cue) return;
    stop.current?.();
    if (cue.action === 'bonus') openBonus(cue.target || '');
    else if (cue.action === 'chapter') go(cue.target || 'ch01');
    else if (cue.action === 'choice') choose(cue.target || '');
    else if (cue.action === 'play') { setView('story'); if (index === frames.length - 1) setIndex(0); setPlaying(true); }
    else if (cue.action === 'pause') setPlaying(false);
    else if (cue.action === 'note') setNotes(true);
    else if (cue.action === 'next' || cue.action === 'previous') select(moveMemoryIndex(index, cue.action, frames.length));
    else if (cue.action === 'ring') { setPlaying(false); setView('proposal'); }
    else if (cue.action === 'last') go('ch11');
    else if (cue.action === 'letters') { setPlaying(false); setView('letters'); }
    else if (cue.action === 'replay') replay();
    else if (cue.action === 'sound' || cue.action === 'subtitles') setProgress(old => ({ ...old, settings: { ...old.settings, [cue.action === 'sound' ? 'sound' : 'subtitles']: !old.settings[cue.action === 'sound' ? 'sound' : 'subtitles'] } }));
  }, [cue]);
  return <section className={`our-timeline memory-room memory-${chapter.scene} ${playing ? 'memory-playing' : ''} ${chapter.id === 'always' ? 'memory-ended' : ''}`} aria-label="Our Timeline">
    <div className="archive-title"><div><p className="stony-label">A.E. STARK / PRIVATE PROJECTOR LOG</p><h2>The Life We Had</h2><p className="stony-handwriting memory-dedication">For Steve. No audience required.</p></div><span className="memory-edition">ROMANTIC<br/>ALTERNATE UNIVERSE</span></div>
    <p className="memory-disclaimer">Unofficial fan-made AU. Movie events are references; romance, diaries and Steve staying in the present are fiction—not MCU canon. Synthetic narration is not an actor recording. In the films, Tony’s family is Pepper and Morgan; Steve’s ending is with Peggy.</p>
    <ArchiveProgress visited={progress.visitedChapterIds.length} onReset={() => { stop.current?.(); setPlaying(false); setProgress(emptyMemoryProgress()); go('ch01'); }}/>
    {saveFailed && <p role="alert">Progress could not be saved in this browser. It remains available for this session.</p>}
    {view === 'letters' ? <LetterVault progress={progress} onBack={back}/> : view === 'bonus' ? <HiddenSceneOverlay key={bonus} trigger={bonus} progress={progress} onBack={back} onSpeak={onSpeak}/> : view === 'proposal' ? <ProposalInteraction onBack={back} onSpeak={onSpeak}/> : <>
      <div className="archive-tabs"><Button variant="ghost" aria-pressed={!canonOnly} onClick={() => collection(false)}>AU / PRIVATE TIMELINE</Button><Button variant="ghost" aria-pressed={canonOnly} onClick={() => collection(true)}>CANON TIMELINE</Button></div>
      <div className="memory-projection"><VintageProjector playing={playing} year={chapter.year} chapterNumber={Number(chapter.sourceId.slice(2))}/><MemoryScene chapter={chapter} canonOnly={canonOnly} subtitles={progress.settings.subtitles} choice={choice} choiceContent={choiceContent} onChoice={choose}/></div>
      {chapter.id === 'civil-war' && <p className="memory-damage" role="status">ARCHIVE DAMAGED / SOME MEMORIES WERE NEVER RECORDED</p>}
      {!canonOnly && notes && <TonyNotesPanel chapter={chapter} detail={detail} onDetail={() => setDetail(!detail)}/>}
      {!canonOnly && <div className="memory-interactions"><Button variant="outline" onClick={() => { stop.current?.(); setPlaying(false); setView('letters'); }}>Open the letter vault</Button>{chapter.id === 'unsent' && <Button variant="ghost" disabled={!progress.visitedChapterIds.includes('ch05') || !progress.visitedChapterIds.includes('ch06')} onClick={() => { setNotes(true); setDetail(true); }}>I NEVER STOPPED</Button>}{chapter.id === 'last-light' && <Button variant="ghost" onClick={() => go('ch12')}>SKIP</Button>}</div>}
      <FilmstripTimeline frames={frames} currentId={chapter.id} visited={progress.visitedChapterIds} onSelect={item => select(frames.indexOf(item))}/>
      {!canonOnly && <div className="memory-bonus-list"><span className="stony-label">OPTIONAL SEALED MEMORIES / TYPE OR SPEAK THE COMMAND</span>{bonusData.map(egg => <Button key={egg.trigger} variant="ghost" onClick={() => openBonus(egg.trigger)}>{bonusUnlocked(progress, egg.unlock) ? egg.title : 'SEALED / keep following the reel'}<small>{egg.trigger}</small></Button>)}</div>}
    </>}
    <ArchiveControls playing={playing} first={index === 0} last={index === frames.length - 1} subtitles={progress.settings.subtitles} notes={notes} sound={progress.settings.sound} canonOnly={canonOnly} onPrevious={() => select(moveMemoryIndex(index, 'previous', frames.length))} onNext={() => select(moveMemoryIndex(index, 'next', frames.length))} onPlay={() => { back(); if (index === frames.length - 1) setIndex(0); setPlaying(!playing); }} onReplay={replay} onSubtitles={() => setProgress(old => ({ ...old, settings: { ...old.settings, subtitles: !old.settings.subtitles } }))} onNotes={() => setNotes(!notes)} onSound={() => setProgress(old => ({ ...old, settings: { ...old.settings, sound: !old.settings.sound } }))} onHome={() => onCommand?.('back to stony')} onExit={() => onCommand?.('mode end')}/>
    <p className="stony-label">SAVED IN THIS BROWSER / CHAPTER 1–12 / PAUSE MEMORY / NEXT MEMORY / SHOW THE RING</p>
  </section>;
}

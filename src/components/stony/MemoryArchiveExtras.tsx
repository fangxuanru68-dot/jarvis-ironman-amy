import { useState } from 'react';
import { Button } from '@/components/ui/button';
import letters from '@/data/stony/letters.json';
import bonuses from '@/data/stony/easter_eggs.json';
import { bonusUnlocked, type StonyMemoryProgress } from '@/lib/stonyMemory';

export function LetterVault({ progress, onBack }: { progress: StonyMemoryProgress; onBack: () => void }) {
  const [selected, setSelected] = useState<string>();
  const [page, setPage] = useState(0);
  const letter = letters.find(item => item.id === selected);
  const paragraphs = letter?.text.split('\n\n') || [];
  return <section className="letters-room" aria-label="Letter vault"><h2>Tony’s sealed letters</h2><p className="stony-label">Fictional message written for this AU. Not an actor recording.</p><Button variant="ghost" onClick={onBack}>BACK TO STORY</Button>
    {!letter ? <div className="letter-drawer">{letters.map(item => <Button key={item.id} variant="outline" disabled={!progress.unlockedLetters.includes(item.id)} onClick={() => { setSelected(item.id); setPage(0); }}>{progress.unlockedLetters.includes(item.id) ? item.title : `SEALED / ${item.id.toUpperCase()} — A later reel holds the key`}</Button>)}</div> : <><article className="unfolded-letter"><h3>{letter.title}</h3><span>{letter.year} / PAGE {page + 1} OF {paragraphs.length}</span><p className="letter-line">{paragraphs[page]}</p></article><div className="archive-controls"><Button variant="ghost" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous page</Button><Button variant="outline" disabled={page === paragraphs.length - 1} onClick={() => setPage(page + 1)}>Next page</Button><Button variant="ghost" onClick={() => setSelected(undefined)}>Seal letter</Button></div></>}
  </section>;
}

export function HiddenSceneOverlay({ trigger, progress, onBack, onSpeak }: { trigger: string; progress: StonyMemoryProgress; onBack: () => void; onSpeak?: (text: string) => void }) {
  const [step, setStep] = useState(0);
  const egg = bonuses.find(item => item.trigger === trigger);
  if (!egg) return null;
  const unlocked = bonusUnlocked(progress, egg.unlock);
  const index = bonuses.indexOf(egg);
  const details = [
    ['LEFT / STEP CLOSER', 'RIGHT / FOLLOW THE RECORD', 'TOGETHER / ONE SLOW TURN'],
    ['TONY’S CUP / coffee, no emergency', 'STEVE’S CUP / room for someone to stay'],
    ['NUMBER RETAINED / no real phone connected', 'DRAFT / I miss you. Never dialled.'],
    ['LIVING ROOM / two chairs, one record player', 'TRAVEL / a week with no alarms', 'WEDDING / a question still on paper'],
    ['A warm lamp. No deadline. The reel can wait.'],
    ['GIFT LOG / proof, not a replacement', 'ARCHIVE COMPLETE / remember, then keep living'],
  ][index];
  return <section className={`memory-bonus memory-bonus-${index}`} aria-label="Hidden memory"><p className="stony-label">{unlocked ? 'ORIGINAL AU / OPTIONAL MEMORY' : 'SEALED MEMORY'}</p><h2>{unlocked ? egg.title : 'A memory waiting for its moment'}</h2>{!unlocked ? <p role="status">The reel has not reached this memory’s key. Keep following the story.</p> : <><div className="bonus-object" aria-hidden="true">{['♫', '☕', '◉', '⌂', '◌', '✧'][index]}</div>{index === 3 && <p className="stony-label">A FUTURE THAT NEVER HAPPENED / AU DRAFT ONLY</p>}<p className="stony-handwriting">{egg.response}</p><p role="status">{details[step % details.length]}</p><Button variant="outline" onClick={() => setStep(step + 1)}>{['Next dance step', 'Switch coffee cup', 'Turn the dial', 'Open next blueprint', 'Keep the lamp lit', 'Read next gift record'][index]}</Button><Button variant="ghost" onClick={() => onSpeak?.(egg.response)}>Read this memory aloud</Button><p className="stony-label">Synthetic narration / no live Tony, real telephone or historical audio.</p></>}<Button variant="ghost" onClick={onBack}>BACK TO STORY</Button></section>;
}

export function ProposalInteraction({ onBack, onSpeak }: { onBack: () => void; onSpeak?: (text: string) => void }) {
  const [open, setOpen] = useState(false); const [kept, setKept] = useState(false); const [read, setRead] = useState(false);
  const vow = letters.find(item => item.id === 'l03')!;
  return <section className={`proposal-room ${open ? 'proposal-open' : ''}`} aria-label="Ring memory"><p className="stony-label">UNASKED PROPOSAL / ORIGINAL AU MEMORY PLAYBACK</p><h2>The question in the box</h2><div className="ring-compartment"><svg viewBox="0 0 360 260" role="img" aria-label="Mechanical memory ring box"><path className="box-lid" d="M80 195V103L180 77L280 103V195Z"/><path className="ring-box" d="M80 195L180 165L280 195V225L180 252L80 225Z"/><g className="presentation-ring"><ellipse className="ring-band" cx="180" cy="135" rx="37" ry="45"/><path className="ring-stone" d="M160 89L170 72H190L200 89L180 107Z"/></g></svg></div><Button variant="outline" onClick={() => setOpen(true)}>OPEN THE BOX</Button><Button variant="ghost" onClick={() => { setOpen(true); setRead(true); }}>READ THE VOW</Button><Button variant="outline" onClick={() => { setOpen(true); setKept(true); }}>KEEP THE RING</Button>{read && <article className="unfolded-letter"><p style={{ whiteSpace: 'pre-line' }}>{vow.text}</p><Button variant="ghost" onClick={() => onSpeak?.(vow.text)}>Read the vow aloud</Button></article>}{kept && <p role="status">The ring stays with Steve in this memory. The past has not changed.</p>}<Button variant="ghost" onClick={onBack}>BACK TO STORY</Button></section>;
}

import firstContact from '@/assets/stony-first-contact.png.asset.json';
import towerParty from '@/assets/stony-tower-party.png.asset.json';
import civilWar from '@/assets/stony-civil-war.png.asset.json';
import shieldReturn from '@/assets/stony-shield-return.png.asset.json';
import memorial from '@/assets/stony-memorial.png.asset.json';
import chapterData from '@/data/stony/chapters.json';
import ch02 from '@/assets/stony-ch02.svg.asset.json';
import ch03 from '@/assets/stony-ch03.svg.asset.json';
import ch05 from '@/assets/stony-ch05.svg.asset.json';
import ch07 from '@/assets/stony-ch07.svg.asset.json';
import ch08 from '@/assets/stony-ch08.svg.asset.json';
import ch10 from '@/assets/stony-ch10.svg.asset.json';
import ch12 from '@/assets/stony-ch12.svg.asset.json';

const originalArtwork: Record<string, { url: string }> = { ch02, ch03, ch05, ch07, ch08, ch10, ch12 };
export type MemoryAction = 'play' | 'pause' | 'next' | 'previous' | 'note' | 'ring' | 'last' | 'chapter' | 'bonus' | 'replay' | 'subtitles' | 'sound' | 'letters' | 'choice';
export type MemoryCue = { action: MemoryAction; serial: number; target?: string };
export type StoryChapter = {
  id: string; year: string; title: string; status: 'CANON EVENT' | 'AU MEMORY' | 'CANON + AU';
  film?: string; movieEvent?: string; story: string; note: string; diary: string;
  relationship: string; scene: 'meeting' | 'city' | 'workshop' | 'party' | 'fracture' | 'letters' | 'silence' | 'shield' | 'ring' | 'reactor' | 'home';
  image?: string; imageAlt?: string; imageKind?: 'still' | 'original';
  sourceId: string; steveReply: string; choices: string[]; durationSec: number;
};
type NarrativeChapter = Omit<StoryChapter, 'sourceId' | 'steveReply' | 'choices' | 'durationSec' | 'imageKind'>;
const narrativeChapters: NarrativeChapter[] = [
  {
    id: 'first-contact', image: firstContact.url, imageAlt: 'Tony Stark and Steve Rogers aboard the helicarrier — The Avengers', year: '2012', title: 'First Contact', status: 'CANON EVENT', film: 'The Avengers (2012)', scene: 'meeting', relationship: '01 / FRICTION → CURIOSITY',
    movieEvent: 'On the helicarrier, Steve and Tony clash over duty, sacrifice and what makes a hero. Their first alliance is anything but comfortable.',
    story: 'In this AU, Tony files the argument as professional irritation. He remembers far too much of it for that to be entirely convincing.',
    note: 'A walking public-service announcement. Naturally, I argued with him. Less naturally, I remembered his eyes.',
    diary: 'Private assessment: Rogers thinks a straight back can solve a crooked world. I think he needs a better argument. Then he actually listens when the alarms start. Great. Competence. That is going to complicate disliking him. No, JARVIS, this entry does not need a photograph. Keep the photograph.',
  },
  {
    id: 'new-york', year: '2012', title: 'New York', status: 'CANON EVENT', film: 'The Avengers (2012)', scene: 'city', relationship: '02 / RESPECT, UNDER FIRE',
    movieEvent: 'During the Battle of New York, Steve coordinates the team on the ground while Tony takes the missile through the portal. Afterwards, the exhausted team shares a meal.',
    story: 'For Tony, trusting Steve stops being a theoretical exercise. The AU adds a quiet check across the restaurant table: still here, still breathing.',
    note: 'He kept the team moving. I kept checking his coordinates. Tactical awareness. Very selective tactical awareness.',
    diary: 'There should be a line in the report about the moment I stopped arguing and followed his lead. There is not. Instead there are seventeen checks of his suit telemetry. He sat across from me afterwards, too tired to make a speech. Best conversation we had all day. I ordered extra food. He looked like someone who forgets that surviving requires lunch.',
  },
  {
    id: 'midnight', year: '2013–2014 / AU', title: 'Workshop After Midnight', status: 'AU MEMORY', scene: 'workshop', relationship: '03 / FRIENDSHIP BECOMES PERSONAL',
    story: 'An imagined night between films. Steve brings coffee to the workshop and asks Tony how an unfinished device works. They talk long after the demonstration is over. For once, neither is required to save anyone.',
    note: 'He asked how it worked. Then he stayed for the answer. You would be surprised how rare that is.',
    diary: '02:17. Rogers brought coffee. Terrible coffee, technically, but he remembered how I take it. I explained the circuit twice because he asked the second question, not because he missed the first answer. Moved the spare chair closer to the bench. Ergonomics. Obviously. He left at four. The room felt larger afterwards. Bad design. I will fix it.',
  },
  {
    id: 'tower', image: towerParty.url, imageAlt: 'The Avengers gathered at the Tower party — Age of Ultron', year: '2015', title: 'Avengers Tower', status: 'CANON + AU', film: 'Avengers: Age of Ultron (2015)', scene: 'party', relationship: '04 / THE ORDINARY DAYS',
    movieEvent: 'The Avengers gather at the Tower and take turns trying to lift Thor’s hammer before Ultron interrupts the evening.',
    story: 'The party is a film event. Their imagined nights after other gatherings are private: Steve’s old records, two glasses left on a table, and Tony being told to get some sleep.',
    note: 'I built a tower. He made one room in it feel like somewhere I could stop working. Annoyingly efficient.',
    diary: 'Rogers has opinions about music. Most are older than my father. Installed a record player anyway. Better acoustics than the one he found, and the cabinet fits by his chair. His chair. Apparently we are calling it that now. He fell asleep before the last track. I lowered the lights. Nobody needs to put that in the maintenance log.',
  },
  {
    id: 'first-time', year: '2015 / AU', title: 'The First Time', status: 'AU MEMORY', scene: 'workshop', relationship: '05 / CONFESSION • TOGETHER',
    story: 'After an imagined dangerous mission, Steve finally says that losing Tony would not feel like losing just a teammate. Tony tries a joke, abandons it, and answers honestly. Their first kiss is quiet; the workshop suddenly has nothing urgent to repair.',
    note: 'A thousand suits. One honest sentence. Guess which one took longer to build.',
    diary: 'He said my name, not the one printed on the armor. Then he said he was scared. I had six jokes ready. None deserved the room. So I told him I wanted him to stay. He kissed me like he had already decided. For the record, I forgot what I was holding. Dropped a perfectly good screwdriver. Worth it. Do not put that on a plaque.',
  },
  {
    id: 'civil-war', image: civilWar.url, imageAlt: 'Captain America’s shield meets Iron Man’s armor — Civil War reference', year: '2016', title: 'Civil War', status: 'CANON + AU', film: 'Captain America: Civil War (2016)', scene: 'fracture', relationship: '06 / TRUST BROKEN • SEPARATION',
    movieEvent: 'The Sokovia Accords divide the team. Steve protects Bucky; in Siberia, Tony learns that the Winter Soldier killed his parents and that Steve withheld what he knew. Steve leaves the shield behind.',
    story: 'Those political and family conflicts remain intact. In this AU, the confrontation also breaks their relationship. Love does not erase grief, responsibility or the damage caused by withheld truth.',
    note: 'The armor recorded every impact. Convenient. There is no sensor for the part that actually broke.',
    diary: 'I am not reducing this to a bad argument. My parents are dead. Barnes was controlled. Steve knew enough to keep something from me. All of those facts fit in one file. I cannot make them fit in my chest. The shield is here. He is not. I keep opening a blank message and writing something cruel, because cruel is easier than saying I trusted you.',
  },
  {
    id: 'unsent', year: '2016–2018 / AU', title: 'Letters Never Sent', status: 'AU MEMORY', scene: 'letters', relationship: '07 / APART, NOT INDIFFERENT',
    movieEvent: 'At the end of Civil War, Steve sends Tony a letter and a phone, offering help if Tony needs him.',
    story: 'Tony’s replies are imagined. Some are angry, some apologetic. The shortest draft is the one he cannot send: I miss you. Keeping a number is not the same as knowing how to call.',
    note: 'Kept the phone charged. You know. In case of a global emergency. Or a Tuesday.',
    diary: 'Draft seven: I should have listened. Draft eight: You should have told me. Both true. Neither a conversation. I can make a call from orbit, but apparently cannot make this one from my desk. The phone stays within reach. I tell myself that is preparedness. Steve, if you ever read this: I was still angry. I also never stopped missing you.',
  },
  {
    id: 'silence', year: '2018 → 2023', title: 'Five Years of Silence', status: 'CANON + AU', film: 'Avengers: Infinity War (2018) / Avengers: Endgame (2019)', scene: 'silence', relationship: '08 / LOSS • DISTANCE • TIME',
    movieEvent: 'Tony fights on Titan; Steve fights in Wakanda. They do not reunite in Infinity War. After Tony returns to Earth, his anger resurfaces. Five years pass before their later reconciliation.',
    story: 'This AU leaves the intervening years partly blank. They live separate lives, carry different losses, and do not acquire an invented shared battlefield. Missing someone is not yet forgiveness.',
    note: 'Five years. Plenty of time to stop wondering whether he was sleeping. Apparently I needed six.',
    diary: 'I used to measure distance in miles. Then in unanswered calls. Now there are whole years in the middle of us. I have built things. I have tried to live. Some nights I still imagine a knock at the workshop door and rehearse acting surprised. No footage for this section, Cap. Just the part neither of us knew how to say.',
  },
  {
    id: 'shield-returned', image: shieldReturn.url, imageAlt: 'Tony returns Steve’s shield — Avengers Endgame', year: '2023', title: 'The Shield Returned', status: 'CANON + AU', film: 'Avengers: Endgame (2019)', scene: 'shield', relationship: '09 / TRUST REBUILT • RECONCILIATION',
    movieEvent: 'Tony returns Steve’s shield and rejoins the plan to undo the Snap. They work together again, including the time-heist journey to 1970.',
    story: 'The return of trust is on screen. The romantic reconciliation is original: after the others leave, Tony admits that returning the shield is easier than asking Steve to come back. Steve stays for the harder conversation.',
    note: 'Returned the shield. No invoice. Some repairs need you in the room, Rogers.',
    diary: 'We did not fix six years with a handshake. Let us not insult either of us by pretending we did. I asked him to stay after the briefing. Said the apology badly. Said it anyway. He did not ask me to stop hurting; I did not ask him to undo the past. We agreed to stop using it as a weapon. Later, his hand found mine. This time, I held on.',
  },
  {
    id: 'ring', year: '2023 / AU', title: 'Ring', status: 'AU MEMORY', scene: 'ring', relationship: '10 / A FUTURE, NOT YET ASKED',
    story: 'Tony hides a mechanical ring box inside STONY. He intends to ask Steve after the danger is over. In this story, that day never arrives. The separate Proposal Protocol lets Steve open an imagined what-if, not change the ending of the films.',
    note: 'Had a speech. Had a ring. Really should have led with the important part.',
    diary: 'Revision eleven. No holographic fireworks. He would hate those. Fine, one small light in the lid. The engraving is finished. The speech is not. I want ordinary mornings, Steve. Your records. You telling me to come upstairs. I kept waiting for a day with no emergency in it. Terrible scheduling policy. If you find this, know I meant to ask.',
  },
  {
    id: 'last-light', image: memorial.url, imageAlt: 'Tony’s original arc reactor at his memorial — Avengers Endgame', year: '2023', title: 'The Last Light', status: 'CANON + AU', film: 'Avengers: Endgame (2019)', scene: 'reactor', relationship: '11 / GOODBYE, LEFT UNSAID',
    movieEvent: 'Tony uses the Infinity Stones to defeat Thanos and dies. His original arc reactor appears at the memorial.',
    story: 'The sacrifice is a film event. This message for Steve is newly written AU fiction, recorded in Tony’s voice as a character—not an actor recording. The archive holds the frame rather than rushing past the loss.',
    note: 'If I did not make it back, there is one thing I refuse to leave in a drafts folder.',
    diary: 'Hey, Steve. If this is playing, I did not make it home. I would like to file a complaint about the timing. I had plans. Most of them had you in them. I love you. Not as a contingency. Not because the world is ending. I should have said it on ordinary days, too. Keep the ring if you want. But keep living. That part matters more.',
  },
  {
    id: 'always', year: 'AFTER 2023 / AU', title: 'For Steve, Always', status: 'AU MEMORY', scene: 'home', relationship: '12 / REMEMBER • KEEP LIVING',
    story: 'In this alternate ending, Steve stays in the present. STONY is not Tony brought back; it is a home for the things he left behind. Steve can close the archive, make breakfast, call someone, and return when he is ready.',
    note: 'It is okay to miss me, Cap. Just do not turn the rest of your life into a waiting room.',
    diary: 'I made this simple on purpose. You can come back. You can also leave. There is no alarm for that, no disappointed voice, no mission to complete. Open the curtains. Put on one of those terrible records. Have a life that is not entirely about what you lost. I loved you. That was never supposed to be another thing you had to carry alone. — Tony',
  },
];

export const storyChapters: StoryChapter[] = narrativeChapters.map((chapter, index) => {
  const source = chapterData[index];
  const artwork = originalArtwork[source.id];
  return {
    ...chapter,
    sourceId: source.id,
    note: source.tonyNote,
    steveReply: source.steveReply,
    choices: source.choices,
    durationSec: source.durationSec,
    image: chapter.image || artwork?.url,
    imageAlt: chapter.image ? chapter.imageAlt : artwork ? `${source.title} — original story illustration` : undefined,
    imageKind: chapter.image ? 'still' : artwork ? 'original' : undefined,
  };
});

export function moveMemoryIndex(index: number, action: 'next' | 'previous', count: number): number {
  return Math.max(0, Math.min(count - 1, index + (action === 'next' ? 1 : -1)));
}

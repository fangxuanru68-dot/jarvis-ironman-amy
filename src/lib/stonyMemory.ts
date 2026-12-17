import chapters from '@/data/stony/chapters.json';
import letters from '@/data/stony/letters.json';
import easterEggs from '@/data/stony/easter_eggs.json';

export type StonyMemorySettings = { sound: boolean; subtitles: boolean };
export type StonyMemoryProgress = {
  visitedChapterIds: string[];
  unlockedLetters: string[];
  unlockedBonuses: string[];
  lastChapterId: string;
  settings: StonyMemorySettings;
};

const KEY = 'jarvis.stony.memory.v1';
const chapterIds = new Set(chapters.map(chapter => chapter.id));
const letterIds = new Set(letters.map(letter => letter.id));
const bonusIds = new Set(easterEggs.map(egg => egg.trigger));

export const emptyMemoryProgress = (): StonyMemoryProgress => ({
  visitedChapterIds: [], unlockedLetters: [], unlockedBonuses: [], lastChapterId: 'ch01',
  settings: { sound: false, subtitles: true },
});

const strings = (value: unknown, allowed: Set<string>) => Array.isArray(value)
  ? [...new Set(value.filter((item): item is string => typeof item === 'string' && allowed.has(item)))]
  : [];

export function readMemoryProgress(storage: Pick<Storage, 'getItem'> = localStorage): StonyMemoryProgress {
  try {
    const value = JSON.parse(storage.getItem(KEY) || 'null');
    if (!value || typeof value !== 'object') return emptyMemoryProgress();
    return {
      visitedChapterIds: strings(value.visitedChapterIds, chapterIds),
      unlockedLetters: strings(value.unlockedLetters, letterIds),
      unlockedBonuses: strings(value.unlockedBonuses, bonusIds),
      lastChapterId: typeof value.lastChapterId === 'string' && chapterIds.has(value.lastChapterId) ? value.lastChapterId : 'ch01',
      settings: {
        sound: value.settings?.sound === true,
        subtitles: value.settings?.subtitles !== false,
      },
    };
  } catch { return emptyMemoryProgress(); }
}

export function writeMemoryProgress(progress: StonyMemoryProgress, storage: Pick<Storage, 'setItem'> = localStorage): boolean {
  try { storage.setItem(KEY, JSON.stringify(progress)); return true; } catch { return false; }
}

export function markChapterVisited(progress: StonyMemoryProgress, chapterId: string): StonyMemoryProgress {
  if (!chapterIds.has(chapterId)) return progress;
  const visitedChapterIds = [...new Set([...progress.visitedChapterIds, chapterId])];
  const unlockedLetters = [...new Set([
    ...progress.unlockedLetters,
    ...letters.filter(letter => visitedChapterIds.includes(letter.unlockedAfter)).map(letter => letter.id),
  ])];
  return { ...progress, visitedChapterIds, unlockedLetters, lastChapterId: chapterId };
}

export function bonusUnlocked(progress: StonyMemoryProgress, unlock: string): boolean {
  if (unlock === 'any') return true;
  const chapterId = unlock.replace(/^after\s+/, '');
  return progress.visitedChapterIds.includes(chapterId);
}

export function markBonusUnlocked(progress: StonyMemoryProgress, trigger: string): StonyMemoryProgress {
  const bonus = easterEggs.find(item => item.trigger === trigger);
  if (!bonus || !bonusUnlocked(progress, bonus.unlock)) return progress;
  return { ...progress, unlockedBonuses: [...new Set([...progress.unlockedBonuses, trigger])] };
}

export function saveMemorySettings(progress: StonyMemoryProgress, settings: Partial<StonyMemorySettings>): StonyMemoryProgress {
  return { ...progress, settings: { ...progress.settings, ...settings } };
}

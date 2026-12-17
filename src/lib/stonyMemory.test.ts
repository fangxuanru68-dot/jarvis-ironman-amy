import { describe, expect, it } from 'vitest';
import { emptyMemoryProgress, markChapterVisited, markBonusUnlocked, bonusUnlocked, readMemoryProgress, writeMemoryProgress } from './stonyMemory';
import letters from '@/data/stony/letters.json';
import bonuses from '@/data/stony/easter_eggs.json';

describe('STONY archive progress rules', () => {
  it.each(letters)('unlocks $id only after $unlockedAfter is visited', letter => {
    const empty = emptyMemoryProgress();
    expect(empty.unlockedLetters).not.toContain(letter.id);
    expect(markChapterVisited(empty, letter.unlockedAfter).unlockedLetters).toContain(letter.id);
  });
  it.each(bonuses)('enforces the $trigger chapter gate', bonus => {
    const empty = emptyMemoryProgress();
    expect(bonusUnlocked(empty, bonus.unlock)).toBe(bonus.unlock === 'any');
    if (bonus.unlock !== 'any') {
      expect(markBonusUnlocked(empty, bonus.trigger)).toBe(empty);
      const visited = markChapterVisited(empty, bonus.unlock.replace('after ', ''));
      expect(markBonusUnlocked(visited, bonus.trigger).unlockedBonuses).toContain(bonus.trigger);
    } else expect(markBonusUnlocked(empty, bonus.trigger).unlockedBonuses).toContain(bonus.trigger);
  });
  it('retains current chapter, settings and unlocks through storage', () => {
    let saved = '';
    const storage = { getItem: () => saved, setItem: (_: string, value: string) => { saved = value; } };
    const progress = markChapterVisited(emptyMemoryProgress(), 'ch10');
    progress.settings = { sound: true, subtitles: false };
    expect(writeMemoryProgress(progress, storage)).toBe(true);
    expect(readMemoryProgress(storage)).toEqual(progress);
    expect(readMemoryProgress({ getItem: () => '{' })).toEqual(emptyMemoryProgress());
  });
  it('does not create duplicate visits or unlock unknown IDs', () => {
    const progress = markChapterVisited(emptyMemoryProgress(), 'ch06');
    expect(markChapterVisited(progress, 'ch06').visitedChapterIds).toEqual(['ch06']);
    expect(markChapterVisited(progress, 'unknown')).toBe(progress);
  });
});
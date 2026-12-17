import { describe, it, expect } from "vitest";
import { parseStonyCommand, emptyStonyStore, readStonyStore, writeStonyStore } from "./stonyProtocol";
describe("STONY commands shared by text and speech", () => {
  it('normalizes chapter and hidden scene commands without sending them as chat', () => {
    expect(parseStonyCommand('  CHAPTER   12! ', true)).toEqual({ kind: 'memory', action: 'chapter', target: 'ch12' });
    expect(parseStonyCommand('Coffee, not a date.', true)).toEqual({ kind: 'memory', action: 'bonus', target: 'coffee, not a date' });
    expect(parseStonyCommand('WHAT STEVE COULDN’T SAY', true)).toEqual({ kind: 'memory', action: 'choice', target: 'WHAT STEVE COULDN’T SAY' });
    expect(parseStonyCommand('chapter 13', true)).toBeNull();
  });
  it("activates case-insensitively on stony only", () => {
    expect(parseStonyCommand(" STONY ", false)).toEqual({ kind: "activate" });
    expect(parseStonyCommand("explain stony", false)).toBeNull();
  });
  it("exits on mode end without intercepting other modes", () => {
    expect(parseStonyCommand("Mode End.", true)).toEqual({ kind: "exit" });
    expect(parseStonyCommand("mode end", false)).toBeNull();
  });
  it.each([ ["language", "language"], ["where’s tony", "tony"], ["i can do this all day", "endurance"], ["show me brooklyn", "brooklyn"], ["i love you", "letter"], ["home", "home"], ["focus mode", "focus"] ])("opens %s as a distinct interaction", (input, panel) => {
    expect(parseStonyCommand(input, true)).toEqual({ kind: "panel", panel });
  });
  it("saves and retrieves notes using spoken or typed commands", () => {
    expect(parseStonyCommand("Save note: Buy a notebook", true)).toEqual({ kind: "note", text: "Buy a notebook" });
    expect(parseStonyCommand("remember Bring my shield", true)).toEqual({ kind: "note", text: "Bring my shield" });
    expect(parseStonyCommand("show notes", true)).toEqual({ kind: "panel", panel: "notes" });
  });
  it("persists notes and unlocked archives between sessions", () => {
    let value = "";
    const storage = { setItem: (_: string, v: string) => { value = v; }, getItem: () => value };
    const store = { ...emptyStonyStore(), notes: [{ id: "1", text: "Read tomorrow", date: "2026-11-14" }], unlocked: ["letter" as const] };
    expect(writeStonyStore(store, storage)).toBe(true);
    expect(readStonyStore(storage)).toEqual(store);
  });
  it("falls back safely on corrupt local records", () => {
    expect(readStonyStore({ getItem: () => "{" })).toEqual(emptyStonyStore());
  });
  it("validates local calendar dates", () => {
    expect(parseStonyCommand("add event: 2026-11-14 | Study", true)).toEqual({ kind: "event", date: "2026-11-14", text: "Study" });
    expect(parseStonyCommand("add event: 2026-02-31 | Study", true)).toBeNull();
  });
  it.each([["show me us", "timeline"], ["check my shield", "shield"], ["what didn’t you tell me", "letters"], ["ring", "proposal"]])("unlocks %s only within STONY", (command, panel) => {
    expect(parseStonyCommand(command, true)).toEqual({ kind: "panel", panel });
    expect(parseStonyCommand(command, false)).toBeNull();
  });
  it("retains all four discovered hidden archives and rejects unknown entries", () => {
    const stored = { ...emptyStonyStore(), unlocked: ["timeline", "shield", "letters", "proposal", "unknown"] };
    expect(readStonyStore({ getItem: () => JSON.stringify(stored) }).unlocked).toEqual(["timeline", "shield", "letters", "proposal"]);
  });
  it.each([["play memories", "play"], ["pause memory", "pause"], ["next memory", "next"], ["previous memory", "previous"], ["tony's note", "note"], ["show the ring", "ring"], ["play the last message", "last"]])("shares the %s memory cue between typed and spoken commands", (command, action) => {
    expect(parseStonyCommand(command, true)).toEqual({ kind: "memory", action });
    expect(parseStonyCommand(command, false)).toBeNull();
  });
});
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useSpeechSynthesis } from "./useSpeechSynthesis";

const voice = (name: string, lang: string) => ({ name, lang } as SpeechSynthesisVoice);
let voices: SpeechSynthesisVoice[];
let spoken: SpeechSynthesisUtterance[];
const cancel = vi.fn();

beforeEach(() => {
  voices = [voice("Google UK English Male", "en-GB"), voice("Microsoft Guy Online (Natural)", "en-US")];
  spoken = [];
  vi.stubGlobal("SpeechSynthesisUtterance", class {
    text: string;
    constructor(text: string) { this.text = text; }
  });
  vi.stubGlobal("speechSynthesis", { cancel, getVoices: () => voices, speak: (u: SpeechSynthesisUtterance) => spoken.push(u) });
});
afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks(); });

describe("STONY synthetic narration", () => {
  it("prefers an available American male voice", () => {
    const { result } = renderHook(() => useSpeechSynthesis());
    act(() => result.current.speak("Nice work, Rogers.", "stony"));
    expect(spoken[0].voice.name).toContain("Guy");
    expect(spoken[0].lang).toBe("en-US");
  });
  it("does not fall back to British English before an available US voice", () => {
    voices = [voice("Daniel", "en-GB"), voice("System English", "en-US")];
    const { result } = renderHook(() => useSpeechSynthesis());
    act(() => result.current.speak("Hey, Steve.", "stony"));
    expect(spoken[0].voice.lang).toBe("en-US");
  });
  it("sets a US language hint when no voices are listed yet", () => {
    voices = [];
    const { result } = renderHook(() => useSpeechSynthesis());
    act(() => result.current.speak("Hey, Steve.", "stony"));
    expect(spoken[0].lang).toBe("en-US");
  });
  it("slows long diary passages and adds pauses without dropping words", () => {
    const { result } = renderHook(() => useSpeechSynthesis());
    act(() => result.current.speak("Steve—I kept it… for you.", "stony"));
    act(() => result.current.speak("I kept the workshop light on for you. ".repeat(10), "stony"));
    expect(spoken[0].text).toBe("Steve, I kept it.  for you.");
    expect(spoken[1].rate).toBeLessThan(spoken[0].rate);
  });
  it("preserves JARVIS and Doom voice parameters", () => {
    const { result } = renderHook(() => useSpeechSynthesis());
    act(() => result.current.speak("Ready, sir.", "jarvis"));
    act(() => result.current.speak("Proceed.", "doom"));
    expect(spoken[0].voice.lang).toBe("en-GB");
    expect([spoken[0].rate, spoken[0].pitch]).toEqual([0.95, 0.85]);
    expect([spoken[1].rate, spoken[1].pitch]).toEqual([0.88, 0.65]);
  });
  it("cancels narration when stopped", () => {
    const { result } = renderHook(() => useSpeechSynthesis());
    act(() => result.current.speak("Hey, Steve.", "stony"));
    act(() => result.current.stop());
    expect(cancel).toHaveBeenCalledTimes(2);
    expect(result.current.isSpeaking).toBe(false);
  });
});
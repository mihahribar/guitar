import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/** Audio that the browser has stopped; `allow` lets it start */
class StoppedAudio {
  static last: StoppedAudio;
  state = 'suspended';
  currentTime = 0;
  destination = {};
  notes = 0;
  allow = () => {};
  constructor() {
    StoppedAudio.last = this;
  }
  resume() {
    return new Promise<void>((resolve) => {
      this.allow = () => {
        this.state = 'running';
        resolve();
      };
    });
  }
  createOscillator() {
    this.notes++;
    return { frequency: { value: 0 }, connect() {}, start() {}, stop() {} };
  }
  createGain() {
    return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} };
  }
}

describe('playChime', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
    vi.stubGlobal('AudioContext', StoppedAudio);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('starts stopped audio first, then plays', async () => {
    const { playChime, unlockChime } = await import('./chime');
    unlockChime();
    const played = playChime();
    expect(StoppedAudio.last.notes).toBe(0);
    StoppedAudio.last.allow();
    await played;
    expect(StoppedAudio.last.notes).toBe(2);
  });

  it('drops a chime when the audio starts too late', async () => {
    const { playChime, unlockChime } = await import('./chime');
    unlockChime();
    const played = playChime();
    vi.advanceTimersByTime(60_000);
    StoppedAudio.last.allow();
    await played;
    expect(StoppedAudio.last.notes).toBe(0);
  });
});

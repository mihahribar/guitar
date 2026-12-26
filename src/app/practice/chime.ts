/** The soft chime at the end of a practice step */

/** Two rising notes, E5 and B5, in Hz */
const NOTES = [659.25, 987.77];
const NOTE_GAP_S = 0.18;
const NOTE_LENGTH_S = 1.2;
const VOLUME = 0.15;

/** A chime that audio could not start within this time is dropped, so it never sounds late */
const MAX_DELAY_MS = 1000;

let context: AudioContext | undefined;

/** Call inside a click or key press: browsers keep audio muted until a user gesture */
export function unlockChime(): void {
  try {
    context ??= new AudioContext();
    if (context.state !== 'running') context.resume().catch(() => {});
  } catch (error) {
    console.warn('Could not start audio for the chime', error);
  }
}

/** Silent when no press has unlocked the audio, or the browser has stopped it since */
export async function playChime(): Promise<void> {
  if (!context) return;
  const output = context;
  const asked = performance.now();
  try {
    if (output.state !== 'running') await output.resume();
    if (output.state !== 'running' || performance.now() - asked > MAX_DELAY_MS) return;
    NOTES.forEach((frequency, i) => {
      const start = output.currentTime + i * NOTE_GAP_S;
      const oscillator = output.createOscillator();
      const gain = output.createGain();
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(VOLUME, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + NOTE_LENGTH_S);
      oscillator.connect(gain);
      gain.connect(output.destination);
      oscillator.start(start);
      oscillator.stop(start + NOTE_LENGTH_S);
    });
  } catch (error) {
    console.warn('Could not play the chime', error);
  }
}

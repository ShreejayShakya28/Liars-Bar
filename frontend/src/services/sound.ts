const audioCache = new Map<string, HTMLAudioElement>();

function getAudio(path: string): HTMLAudioElement {
  let audio = audioCache.get(path);
  if (!audio) {
    audio = new Audio(path);
    audioCache.set(path, audio);
  }
  return audio;
}

export const AUDIO_DURATIONS: Record<string, number> = {
  liar: 2.0,
  right_guess: 2.0,
  wrong_guess: 2.5,
  one_ace: 1.2,
  one_king: 1.2,
  one_queen: 1.2,
  two_ace: 1.5,
  two_king: 1.5,
  two_queen: 1.5,
  three_ace: 1.8,
  three_king: 1.8,
  three_queen: 1.8,
};

export function playSound(name: string) {
  try {
    const audio = getAudio(`/audio/${name}.mp3`);
    audio.currentTime = 0;
    audio.play().catch(() => {});
  } catch {}
}

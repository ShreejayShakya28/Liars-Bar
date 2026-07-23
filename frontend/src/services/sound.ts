const audioCache = new Map<string, HTMLAudioElement>();

function getAudio(path: string): HTMLAudioElement {
  let audio = audioCache.get(path);
  if (!audio) {
    audio = new Audio(path);
    audioCache.set(path, audio);
  }
  return audio;
}

export function playSound(name: string) {
  try {
    const audio = getAudio(`/audio/${name}.mp3`);
    audio.currentTime = 0;
    audio.play().catch(() => {});
  } catch {}
}

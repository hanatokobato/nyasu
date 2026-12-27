let current: HTMLAudioElement | undefined;

// One sound at a time: a new one stops the one still playing.
export const playSound = (url?: string) => {
  if (!url) return;

  current?.pause();
  current = new Audio(url);
  current.play().catch((e) => {
    // Stopped by the next sound before it started.
    if (e.name !== 'AbortError') throw e;
  });
};

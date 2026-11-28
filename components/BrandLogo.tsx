'use client';

import { useEffect, useState } from 'react';

const FINAL_TEXT = 'soubai';
// Deterministic first frame so server and client render the same markup.
const INITIAL_TEXT = '$!@:;?';
const GLYPHS = '$!@:;?#%&*<>/\\|=+~^';
const TOTAL_MS = 2600; // full decode duration
const SCRAMBLE_ONLY_MS = 700; // pure noise before letters start locking in
const TICK_MS = 60;

const randomGlyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

export default function BrandLogo() {
  const [text, setText] = useState(INITIAL_TEXT);
  const [lockedCount, setLockedCount] = useState(0);
  const [isDone, setIsDone] = useState(false);
  // Bumped on click to replay the decode; 0 is the first run on page load.
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    const interval = setInterval(() => {
      const elapsed = performance.now() - start;

      // Reduced motion: settle on the first tick instead of decoding
      if (prefersReducedMotion || elapsed >= TOTAL_MS) {
        clearInterval(interval);
        setText(FINAL_TEXT);
        setLockedCount(FINAL_TEXT.length);
        setIsDone(true);
        return;
      }

      const progress = Math.max(0, (elapsed - SCRAMBLE_ONLY_MS) / (TOTAL_MS - SCRAMBLE_ONLY_MS));
      const locked = Math.min(FINAL_TEXT.length, Math.floor(progress * FINAL_TEXT.length));
      setLockedCount(locked);
      setText(
        FINAL_TEXT.split('')
          .map((char, i) => (i < locked ? char : randomGlyph()))
          .join('')
      );
    }, TICK_MS);

    return () => clearInterval(interval);
  }, [runId]);

  // Replay: every run starts from the same scrambled frame as the page load
  const replay = () => {
    setText(INITIAL_TEXT);
    setLockedCount(0);
    setIsDone(false);
    setRunId((n) => n + 1);
  };

  return (
    // A button, not a link: clicking replays the decode animation and stays on the current page
    <button
      type="button"
      onClick={replay}
      aria-label="soubai (replay logo animation)"
      className="inline-flex items-center font-mono font-bold text-lg tracking-wide select-none rounded cursor-pointer bg-transparent border-0 p-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terminal-accent"
    >
      <span aria-hidden="true" className="whitespace-pre">
        {text.split('').map((char, i) => (
          <span
            key={i}
            className={
              i < lockedCount
                ? 'text-terminal-accent transition-colors duration-200'
                : 'text-terminal-text-secondary opacity-70'
            }
          >
            {char}
          </span>
        ))}
      </span>
      <span
        aria-hidden="true"
        className={`text-terminal-accent ml-0.5 transition-opacity duration-500 ${
          isDone ? 'opacity-0' : 'animate-blink'
        }`}
      >
        _
      </span>
    </button>
  );
}

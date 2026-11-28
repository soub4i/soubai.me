'use client';

import { useEffect, useRef } from 'react';

// YouTube serves a 120x90 grey placeholder (not an error) when a size doesn't exist,
// e.g. videos that never got a maxresdefault. Step down until a real frame loads.
const YT_FALLBACKS = ['maxresdefault', 'sddefault', 'hqdefault'];
const PLACEHOLDER_MAX_WIDTH = 120;

function nextYouTubeSize(src: string): string | null {
  const match = src.match(/\/vi\/[^/]+\/([a-z]+)\.jpg/);
  if (!match) return null;
  const index = YT_FALLBACKS.indexOf(match[1]);
  if (index === -1 || index === YT_FALLBACKS.length - 1) return null;
  return src.replace(`${match[1]}.jpg`, `${YT_FALLBACKS[index + 1]}.jpg`);
}

export default function TalkThumbImage({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLImageElement>(null);

  const check = () => {
    const img = ref.current;
    if (!img || !img.complete) return;
    const isPlaceholder = img.naturalWidth === 0 || img.naturalWidth <= PLACEHOLDER_MAX_WIDTH;
    if (!isPlaceholder) return;
    const next = nextYouTubeSize(img.currentSrc || img.src);
    if (next) img.src = next;
  };

  // The image may finish loading before hydration, so also check once on mount.
  useEffect(check, []);

  return (
    <img
      ref={ref}
      src={src}
      alt={alt}
      loading="lazy"
      onLoad={check}
      onError={check}
      className="talk-thumb-img absolute inset-0 w-full h-full object-cover"
    />
  );
}

import { Maximize2 } from 'lucide-react';

interface ArticleImageProps {
  src: string;
  alt?: string;
  eager?: boolean;
}

/**
 * One frame for every article image (hero and in-content): 16:9, capped at
 * max-w-3xl, the whole picture visible (object-contain) over a blurred copy
 * of itself, and a click opens the original at full size.
 * Built from inline elements only, so it is valid inside markdown <p> tags.
 */
export default function ArticleImage({ src, alt = '', eager = false }: ArticleImageProps) {
  return (
    <a
      href={src}
      target="_blank"
      rel="noopener noreferrer"
      title="Open full-size image"
      className="group not-prose relative block w-full max-w-3xl mx-auto my-6 aspect-video overflow-hidden rounded-lg border border-terminal-border bg-black/40 transition-colors duration-300 hover:border-terminal-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terminal-accent"
    >
      <img
        src={src}
        alt=""
        aria-hidden="true"
        loading={eager ? 'eager' : 'lazy'}
        className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-40"
      />
      <img
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        className="relative w-full h-full object-contain"
      />
      <span
        aria-hidden="true"
        className="absolute bottom-2 right-2 inline-flex items-center justify-center w-8 h-8 rounded-md border border-terminal-accent/40 bg-black/70 text-terminal-accent opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        <Maximize2 className="w-4 h-4" />
      </span>
    </a>
  );
}

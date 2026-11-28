import type { CSSProperties, ReactNode } from 'react';
import { Calendar, Code, Star } from 'lucide-react';
import { siGithub, siGo, siJavascript, siRust, siTypescript, siVuedotjs, type SimpleIcon } from 'simple-icons';
import BrandIcon from './BrandIcon';
import Reveal from './Reveal';

export interface Repo {
  name: string;
  url: string;
  description: string;
  stars: number;
  language: string;
  updated: string;
}

const LANGUAGE_ICONS: Record<string, SimpleIcon> = {
  Go: siGo,
  Rust: siRust,
  Vue: siVuedotjs,
  TypeScript: siTypescript,
  JavaScript: siJavascript,
};

const METER_CELLS = 10;

// Some brand colours (e.g. Rust's #000000) vanish on the dark theme; fall back to the text colour.
function readableBrandColor(hex: string): string {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance < 0.15 ? 'var(--terminal-text)' : `#${hex}`;
}

function LanguageBadge({ language }: { language: string }) {
  const icon = LANGUAGE_ICONS[language];
  const mark: ReactNode = icon ? (
    <BrandIcon icon={icon} className="w-3.5 h-3.5" />
  ) : (
    <Code className="w-3.5 h-3.5" aria-hidden="true" />
  );
  return (
    <span
      className="inline-flex items-center gap-1.5 text-[color:var(--lang)]"
      style={{ '--lang': icon ? readableBrandColor(icon.hex) : '#ffb347' } as CSSProperties}
    >
      {mark}
      <span className="text-terminal-text-secondary">{language}</span>
    </span>
  );
}

export default function RepoCard({ repo, index, maxStars }: { repo: Repo; index: number; maxStars: number }) {
  const filled = repo.stars > 0 ? Math.max(1, Math.round((repo.stars / Math.max(1, maxStars)) * METER_CELLS)) : 0;

  return (
    <Reveal className="reveal h-full" delay={(index % 2) * 120}>
      <article className="repo-card group relative flex h-full flex-col overflow-hidden rounded-lg border border-terminal-border bg-terminal-bg/50 font-mono transition-all duration-300 hover:-translate-y-1 hover:border-terminal-accent/70 hover:shadow-[0_0_24px_var(--terminal-shadow)] focus-within:border-terminal-accent">
        {/* window title bar */}
        <div className="flex items-center justify-between gap-3 border-b border-terminal-border bg-terminal-bg/60 px-4 py-2">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
          </div>
          <span className="min-w-0 truncate text-xs text-terminal-text-secondary transition-colors group-hover:text-terminal-accent">
            ~/oss/{repo.name}
          </span>
          <BrandIcon icon={siGithub} className="w-4 h-4 shrink-0 text-terminal-text-secondary transition-colors group-hover:text-terminal-accent" />
        </div>

        <div className="flex flex-1 flex-col p-4 md:p-5">
          <h3 className="mb-2 text-base md:text-lg font-bold text-terminal-accent break-words">
            {/* Stretched link: the whole card opens the repository */}
            <a
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${repo.name} on GitHub`}
              className="outline-none after:absolute after:inset-0 after:content-['']"
            >
              {repo.name}
            </a>
          </h3>

          <p className="mb-4 flex-1 text-xs md:text-sm leading-relaxed text-terminal-text-secondary">{repo.description}</p>

          {/* stats */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
            <LanguageBadge language={repo.language} />

            <span className="inline-flex items-center gap-1.5" title={`${repo.stars} stars`}>
              <Star className="w-3.5 h-3.5 text-terminal-accent" aria-hidden="true" />
              <span className="star-meter tracking-tighter" aria-hidden="true">
                {Array.from({ length: METER_CELLS }, (_, i) => (
                  <span
                    key={i}
                    className={i < filled ? 'star-cell star-cell--on' : 'star-cell'}
                    style={{ '--i': i } as CSSProperties}
                  >
                    {i < filled ? '█' : '░'}
                  </span>
                ))}
              </span>
              <span className="text-terminal-text-secondary tabular-nums">{repo.stars} stars</span>
            </span>

            <span className="inline-flex items-center gap-1.5 text-terminal-text-secondary">
              <Calendar className="w-3.5 h-3.5 text-terminal-accent" aria-hidden="true" />
              Updated {repo.updated}
            </span>
          </div>

          {/* hover: the clone command types in */}
          <div className="mt-4 border-t border-terminal-border pt-3 text-[11px] text-terminal-text-secondary" aria-hidden="true">
            <span className="text-terminal-accent">$</span>{' '}
            <span className="repo-clone inline-block max-w-full overflow-hidden whitespace-nowrap align-bottom">
              git clone {repo.url}
            </span>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

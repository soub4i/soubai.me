import type { CSSProperties, ReactNode } from 'react';
import { Calendar, Code, Globe, Landmark, MapPin, Mic, Presentation, Video } from 'lucide-react';
import { siGithub, siGoogleslides, siYoutube } from 'simple-icons';
import BrandIcon from './BrandIcon';
import Reveal from './Reveal';
import TalkThumbImage from './TalkThumbImage';

export type TalkLinkKind = 'video' | 'slides' | 'demo' | 'conference';

export interface TalkLink {
  kind: TalkLinkKind;
  href: string;
  label: string;
}

export interface Talk {
  title: string;
  description?: string;
  date: string;
  event?: string;
  location?: string;
  image?: string;
  links: TalkLink[];
}

const isYouTube = (href: string) => /(^|\.)youtube\.com|youtu\.be/.test(new URL(href).hostname);

/** Picks the most specific logo for a link: brand marks where the host is known, Lucide otherwise. */
function linkVisual(link: TalkLink): { icon: ReactNode; brandHex: string } {
  const host = new URL(link.href).hostname;
  const brand = (icon: typeof siYoutube) => ({ icon: <BrandIcon icon={icon} className="w-5 h-5" />, brandHex: `#${icon.hex}` });
  const lucide = (Icon: typeof Video) => ({ icon: <Icon className="w-5 h-5" aria-hidden="true" />, brandHex: '#ffb347' });

  if (link.kind === 'video') return isYouTube(link.href) ? brand(siYoutube) : lucide(Video);
  if (link.kind === 'slides') return host.endsWith('docs.google.com') ? brand(siGoogleslides) : lucide(Presentation);
  if (link.kind === 'demo') return host.endsWith('github.com') ? brand(siGithub) : lucide(Code);
  return lucide(Globe);
}

function ActionButton({ link }: { link: TalkLink }) {
  const { icon, brandHex } = linkVisual(link);
  return (
    <a
      href={link.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={link.label}
      className="group/btn relative inline-flex items-center justify-center w-10 h-10 rounded-md border border-terminal-accent/30 bg-terminal-bg/60 text-terminal-accent transition-all duration-200 hover:-translate-y-0.5 hover:text-[color:var(--brand)] hover:border-[color:var(--brand)] hover:shadow-[0_0_16px_var(--terminal-shadow)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terminal-accent"
      style={{ '--brand': brandHex } as CSSProperties}
    >
      {icon}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded border border-terminal-accent/40 bg-black/90 px-2 py-1 font-mono text-[11px] text-terminal-accent opacity-0 transition-all duration-200 group-hover/btn:translate-y-0 group-hover/btn:opacity-100 group-focus-visible/btn:translate-y-0 group-focus-visible/btn:opacity-100"
      >
        ❯ {link.label}
      </span>
    </a>
  );
}

export default function TalkCard({ talk, index }: { talk: Talk; index: number }) {
  const watchLink = talk.links.find((l) => l.kind === 'video');
  const isFlipped = index % 2 === 1;
  const channel = String(index + 1).padStart(2, '0');

  const thumbInner = talk.image ? (
    <>
      <TalkThumbImage src={talk.image} alt={talk.title} />
      <span className="scanlines absolute inset-0" aria-hidden="true" />
      <span
        className="absolute top-2 left-2 rounded border border-terminal-accent/40 bg-black/75 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-widest text-terminal-accent"
        aria-hidden="true"
      >
        CH.{channel}
      </span>
      {watchLink && isYouTube(watchLink.href) && (
        <span className="talk-play absolute inset-0 grid place-items-center" aria-hidden="true">
          <BrandIcon icon={siYoutube} className="w-14 h-14 md:w-16 md:h-16" />
        </span>
      )}
    </>
  ) : null;

  return (
    <li>
      <Reveal className="crt-reveal relative pl-9 md:pl-16">
        <span className="talk-node" aria-hidden="true" />
        <article className="talk-card group grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-center gap-5 md:gap-8 rounded-lg border border-terminal-border bg-terminal-bg/40 p-4 md:p-6 transition-colors duration-300 hover:border-terminal-accent/60">
          {thumbInner && (
            <div className={isFlipped ? 'lg:order-2' : ''}>
              {watchLink ? (
                <a
                  href={watchLink.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${watchLink.label}: ${talk.title}`}
                  className="talk-thumb relative block aspect-video overflow-hidden rounded-md border border-terminal-accent/20 bg-black"
                >
                  {thumbInner}
                </a>
              ) : (
                <div className="talk-thumb relative aspect-video overflow-hidden rounded-md border border-terminal-accent/20 bg-black">
                  {thumbInner}
                </div>
              )}
            </div>
          )}

          <div className="min-w-0">
            <div className="flex items-start gap-3 mb-3">
              <Mic className="w-5 h-5 md:w-6 md:h-6 mt-0.5 shrink-0 text-terminal-accent" aria-hidden="true" />
              <div className="min-w-0">
                <h3 className="font-bold terminal-text font-mono text-lg md:text-xl leading-snug">{talk.title}</h3>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs md:text-sm text-terminal-text-secondary mt-1.5 font-mono">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 shrink-0 text-terminal-accent" aria-hidden="true" />
                    {talk.date}
                  </span>
                  {talk.event && (
                    <span className="inline-flex items-center gap-1.5">
                      <Landmark className="w-3.5 h-3.5 shrink-0 text-terminal-accent" aria-hidden="true" />
                      {talk.event}
                    </span>
                  )}
                  {talk.location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-terminal-accent" aria-hidden="true" />
                      {talk.location}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {talk.description && (
              <p className="text-xs md:text-sm terminal-text/80 mb-4 leading-relaxed">{talk.description}</p>
            )}

            {talk.links.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-1">
                {talk.links.map((link) => (
                  <ActionButton key={link.href + link.kind} link={link} />
                ))}
              </div>
            )}
          </div>
        </article>
      </Reveal>
    </li>
  );
}

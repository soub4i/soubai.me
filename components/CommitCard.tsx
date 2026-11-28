import Link from 'next/link';
import { Calendar, Clock, Tags } from 'lucide-react';
import Image from './Image';
import Reveal from './Reveal';

export interface CommitPost {
  slug: string;
  title: string;
  description: string;
  date: string;
  readTime: number;
  category?: string;
  tags?: string[];
  image?: string;
}

/** Stable 7-char "commit hash" derived from the slug (FNV-1a), so it never changes between builds. */
export function shortHash(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0').slice(0, 7);
}

export default function CommitCard({ post, isHead }: { post: CommitPost; isHead: boolean }) {
  return (
    <li className={`commit relative pl-9 md:pl-14 ${isHead ? 'pb-10' : 'pb-6'}`}>
      <span className={`commit-node ${isHead ? 'commit-node--head' : ''}`} aria-hidden="true" />
      <Reveal className="reveal">
        <article
          className={`commit-card group relative grid grid-cols-1 items-start gap-4 md:gap-6 rounded-lg border bg-terminal-bg-secondary p-4 md:p-5 transition-all duration-300 hover:border-terminal-accent/70 hover:shadow-[0_0_24px_var(--terminal-shadow)] focus-within:border-terminal-accent ${
            isHead
              ? 'border-terminal-accent/40 md:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]'
              : 'border-terminal-border md:grid-cols-[minmax(0,1fr)_17.5rem]'
          }`}
        >
          <div className="min-w-0 order-2 md:order-1">
            {/* git decorations: hash (HEAD -> main, category) */}
            <div className="mb-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 font-mono text-xs">
              <span className="font-semibold text-terminal-accent">{shortHash(post.slug)}</span>
              {(isHead || post.category) && (
                <span className="text-terminal-text-secondary">
                  (
                  {isHead && (
                    <>
                      <span className="git-head font-bold">HEAD -&gt; main</span>
                      {post.category && ', '}
                    </>
                  )}
                  {post.category && <span className="git-branch">{post.category}</span>})
                </span>
              )}
            </div>

            {/* Title = commit message. Stretched link: the whole card opens the post. */}
            <Link
              href={`/post/${post.slug}`}
              className="outline-none after:absolute after:inset-0 after:rounded-lg after:content-['']"
            >
              <h3
                className={`font-bold terminal-text group-hover:text-terminal-accent transition-colors ${
                  isHead ? 'text-xl md:text-2xl mb-3' : 'text-lg md:text-xl mb-2'
                }`}
              >
                {post.title}
              </h3>
            </Link>

            <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-terminal-text-secondary">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 shrink-0 text-terminal-accent" aria-hidden="true" />
                {post.date}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 shrink-0 text-terminal-accent" aria-hidden="true" />
                {post.readTime} min read
              </span>
              {post.tags && post.tags.length > 0 && (
                <span className="inline-flex flex-wrap items-center gap-1.5">
                  <Tags className="w-3.5 h-3.5 shrink-0 text-terminal-accent" aria-hidden="true" />
                  {post.tags.map((tag) => (
                    <span key={tag} className="text-terminal-accent/90">#{tag}</span>
                  ))}
                </span>
              )}
            </div>

            {/* Description = commit body */}
            <p
              className={`text-terminal-text-secondary leading-relaxed ${
                isHead ? 'text-base md:text-lg line-clamp-4' : 'text-sm md:text-base line-clamp-3'
              }`}
            >
              {post.description}
            </p>
          </div>

          {post.image && (
            <div className="pointer-events-none order-1 md:order-2 relative w-full aspect-video overflow-hidden rounded-md border border-terminal-border transition-colors duration-300 group-hover:border-terminal-accent/70">
              <Image
                alt={post.title}
                src={`/${post.image}`}
                webpSrc={`/${post.image}?webp`}
                previewSrc={`/${post.image}?lqip-colors`}
                className={`commit-thumb ${isHead ? 'commit-thumb--head' : ''} absolute inset-0 w-full h-full object-cover object-center`}
                style={{ height: '100%' }}
              />
            </div>
          )}
        </article>
      </Reveal>
    </li>
  );
}

/** Year marker on the graph, rendered like a git tag. */
export function YearTag({ year }: { year: string }) {
  return (
    <li className="commit-tag relative pl-9 md:pl-14 pb-6" aria-label={`Posts from ${year}`}>
      <span className="commit-tag-node" aria-hidden="true" />
      <span className="inline-flex items-center gap-2 font-mono text-xs md:text-sm">
        <span className="git-tag font-semibold">tag: v{year}</span>
        <span className="h-px w-16 md:w-32 bg-terminal-accent/30" aria-hidden="true" />
      </span>
    </li>
  );
}

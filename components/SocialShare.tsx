'use client';

import { useState, type CSSProperties, type ReactNode } from 'react';
import { Check, Link as LinkIcon } from 'lucide-react';
import { siFacebook, siReddit, siX } from 'simple-icons';
import BrandIcon from './BrandIcon';

interface SocialShareProps {
  url: string;
  title: string;
  description?: string;
  hashtags?: string[];
}

type Platform = 'twitter' | 'linkedin' | 'facebook' | 'reddit';

// simple-icons does not ship a LinkedIn mark, so it gets a typographic one in the same chip style.
const LinkedInMark = () => (
  <span aria-hidden="true" className="inline-flex items-center justify-center w-4 h-4 rounded-[3px] bg-current">
    <span className="text-[10px] font-bold leading-none text-terminal-bg">in</span>
  </span>
);

const PLATFORMS: { id: Platform; label: string; icon: ReactNode; brand: string }[] = [
  { id: 'twitter', label: 'X / Twitter', icon: <BrandIcon icon={siX} className="w-4 h-4" />, brand: 'var(--terminal-text)' },
  { id: 'linkedin', label: 'LinkedIn', icon: <LinkedInMark />, brand: '#0A66C2' },
  { id: 'facebook', label: 'Facebook', icon: <BrandIcon icon={siFacebook} className="w-4 h-4" />, brand: `#${siFacebook.hex}` },
  { id: 'reddit', label: 'Reddit', icon: <BrandIcon icon={siReddit} className="w-4 h-4" />, brand: `#${siReddit.hex}` },
];

const chipClass =
  'inline-flex items-center gap-2 h-10 px-3.5 rounded-md border font-mono text-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_0_16px_var(--terminal-shadow)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terminal-accent';

export default function SocialShare({ url, title, description, hashtags = [] }: SocialShareProps) {
  const [copied, setCopied] = useState(false);

  const fullUrl = typeof window !== 'undefined' ? `${window.location.origin}${url}` : url;
  const shareText = `${title}${description ? ` - ${description}` : ''}`;
  const twitterHashtags = hashtags.length > 0 ? `&hashtags=${hashtags.join(',')}` : '';

  const shareLinks: Record<Platform, string> = {
    twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(fullUrl)}${twitterHashtags}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(fullUrl)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(fullUrl)}`,
    reddit: `https://reddit.com/submit?url=${encodeURIComponent(fullUrl)}&title=${encodeURIComponent(title)}`,
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const handleShare = (platform: Platform) => {
    window.open(shareLinks[platform], '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="rounded-lg border border-terminal-accent/20 bg-terminal-bg/30 p-5 md:p-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="font-mono">
          <div className="text-sm">
            <span className="command-prompt">$</span> <span className="text-terminal-text">share --post</span>
          </div>
          <h3 className="text-xs text-terminal-text-secondary mt-1">Share this post</h3>
        </div>

        <div className="flex flex-wrap gap-2">
          {PLATFORMS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => handleShare(p.id)}
              title={`Share on ${p.label}`}
              className={`${chipClass} border-terminal-accent/30 bg-terminal-bg/60 text-terminal-text-secondary hover:text-[color:var(--brand)] hover:border-[color:var(--brand)]`}
              style={{ '--brand': p.brand } as CSSProperties}
            >
              {p.icon}
              {p.label}
            </button>
          ))}

          <button
            type="button"
            onClick={copyToClipboard}
            title="Copy link"
            aria-live="polite"
            className={`${chipClass} ${
              copied
                ? 'border-terminal-accent bg-terminal-accent/15 text-terminal-accent'
                : 'border-terminal-accent/30 bg-terminal-bg/60 text-terminal-accent hover:border-terminal-accent'
            }`}
          >
            {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <LinkIcon className="w-4 h-4" aria-hidden="true" />}
            {copied ? 'Copied!' : 'Copy Link'}
          </button>
        </div>
      </div>
    </div>
  );
}

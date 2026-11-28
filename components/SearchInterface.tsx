'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { searchContent } from '../utils/search';

interface SearchInterfaceProps {
  /** Called when the panel should close (Esc). */
  onClose?: () => void;
}

export default function SearchInterface({ onClose }: SearchInterfaceProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  // The query that was last searched, so "no results" only shows after a search ran
  const [searchedQuery, setSearchedQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // Ready to type as soon as the panel opens
  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      setSearchedQuery('');
      return;
    }

    setIsSearching(true);
    try {
      const searchResults = await searchContent(searchQuery, 10);
      setResults(searchResults);
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setSearchedQuery(searchQuery);
      setIsSearching(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch(query);
    } else if (e.key === 'Escape') {
      onClose?.();
    }
  };

  return (
    <div
      role="search"
      className="max-w-2xl mx-auto p-6 bg-terminal-bg-secondary text-terminal-text rounded-lg border border-terminal-border shadow-lg"
    >
      <div className="mb-4">
        <h3 className="text-lg font-mono text-terminal-text mb-2">Search Content</h3>
        <div className="flex items-center gap-2">
          <span className="text-terminal-accent font-mono" aria-hidden="true">❯</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search posts and talks..."
            aria-label="Search posts and talks"
            className="flex-1 min-w-0 bg-transparent text-terminal-text placeholder:text-terminal-text-secondary border-b border-terminal-accent/30 outline-none font-mono text-sm pb-1 focus:border-terminal-accent"
          />
          <button
            type="button"
            onClick={() => handleSearch(query)}
            className="text-terminal-accent hover:text-terminal-text transition-colors font-mono text-sm px-3 py-1 border border-terminal-accent/30 hover:border-terminal-accent rounded"
          >
            {isSearching ? '...' : 'Search'}
          </button>
        </div>
      </div>

      {results.length > 0 && (
        <div className="space-y-4">
          <div className="text-sm text-terminal-text-secondary font-mono">
            Found {results.length} result{results.length !== 1 ? 's' : ''}
          </div>

          {results.map((result, index) => (
            <div key={index} className="border-b border-terminal-border pb-4 last:border-b-0">
              <div className="flex items-start justify-between gap-3 mb-2">
                <Link
                  // Posts have their own page; talks are listed on /talks
                  href={result.type === 'post' ? `/post/${result.slug}` : '/talks'}
                  className="text-terminal-accent hover:text-terminal-text transition-colors font-mono text-sm font-semibold hover:underline"
                >
                  {result.title}
                </Link>
                <div className="flex shrink-0 items-center gap-2 text-xs font-mono text-terminal-text-secondary">
                  <span
                    className={`px-2 py-1 rounded border ${
                      result.category === 'talk'
                        ? 'border-terminal-border text-terminal-text-secondary'
                        : 'border-terminal-accent/30 bg-terminal-accent/10 text-terminal-accent'
                    }`}
                  >
                    {result.category}
                  </span>
                  <span>{result.date}</span>
                </div>
              </div>

              {result.description && (
                <p className="text-sm text-terminal-text-secondary mb-2 line-clamp-2">
                  {result.description.length > 150
                    ? `${result.description.substring(0, 150)}...`
                    : result.description
                  }
                </p>
              )}

              {result.tags && result.tags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {result.tags.slice(0, 3).map((tag: string, tagIndex: number) => (
                    <span
                      key={tagIndex}
                      className="text-xs px-2 py-1 bg-terminal-accent/10 text-terminal-accent rounded font-mono"
                    >
                      #{tag}
                    </span>
                  ))}
                  {result.tags.length > 3 && (
                    <span className="text-xs text-terminal-text-secondary font-mono">
                      +{result.tags.length - 3} more
                    </span>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {searchedQuery && searchedQuery === query && results.length === 0 && !isSearching && (
        <div className="text-center py-8">
          <div className="text-terminal-text-secondary font-mono text-sm">
            No results found for {'"'}{searchedQuery}{'"'}
          </div>
          <div className="text-terminal-text-secondary opacity-70 font-mono text-xs mt-2">
            Try different keywords or check spelling
          </div>
        </div>
      )}
    </div>
  );
}

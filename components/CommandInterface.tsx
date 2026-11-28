'use client';

import { useState, useRef, useEffect, useLayoutEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Menu, Moon, Sun, X } from 'lucide-react';
import MatrixBackground from './MatrixBackground';
import SearchInterface from './SearchInterface';
import BrandLogo from './BrandLogo';

const commands = {
  'help': 'Available commands: help, ls posts, cat posts/[id].md, cat about, cd talks, cd oss, cd uses, search, clear',
  'ls posts': 'Navigate to posts listing',
  'cat posts/<id>.md': 'Display specific post by ID',
  'cat about': 'Display about page',
  'cd talks': 'Navigate to talks page',
  'cd oss': 'Navigate to open source page',
  'cd uses': 'Navigate to uses page',
  'search': 'Open search interface for posts and talks',
  'clear': 'Clear terminal output'
};

// Shown when someone tries to switch to Light Mode while Hacker Mode is on.
const HACKER_THEME_DENIED = [
  'ACCESS DENIED: light_mode.exe not found. Hackers photosynthesize in the dark.',
  'sudo: light mode is not in the sudoers file. This incident will be reported.',
  'ERR_0xDARK: sunlight would corrupt the matrix. Stay in the shadows, operator.',
];

type Theme = 'dark' | 'light';

const NAV_ITEMS = [
  { href: '/', label: 'HOME', mobileLabel: 'HOME' },
  { href: '/talks', label: 'TALKS', mobileLabel: 'TALKS' },
  { href: '/oss', label: 'OPEN SOURCE', mobileLabel: 'OSS' },
  { href: '/about', label: 'ABOUT', mobileLabel: 'ABOUT' },
  { href: '/uses', label: 'USES', mobileLabel: 'USES' },
];

// Current section for the nav. Articles (/post/...) belong to HOME, where they are listed.
function isActivePath(pathname: string | null, href: string): boolean {
  const path = (pathname || '/').replace(/\/+$/, '') || '/';
  if (href === '/') return path === '/' || path.startsWith('/post');
  return path === href || path.startsWith(`${href}/`);
}

// Hacker Mode is remembered for the browser session (cleared when the tab/browser closes).
const HACKER_SESSION_KEY = 'hackerMode';
const rememberHackerMode = (on: boolean) => {
  try {
    if (on) sessionStorage.setItem(HACKER_SESSION_KEY, '1');
    else sessionStorage.removeItem(HACKER_SESSION_KEY);
  } catch {}
};

export default function CommandInterface() {
  const [command, setCommand] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [showTerminal, setShowTerminal] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [matrixTrigger, setMatrixTrigger] = useState(0);
  const [currentTheme, setCurrentTheme] = useState<Theme>('dark');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [hackerToast, setHackerToast] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuPanelRef = useRef<HTMLDivElement>(null);
  const navLinksRef = useRef<HTMLDivElement>(null);
  const navIndicatorRef = useRef<HTMLSpanElement>(null);
  const terminalRef = useRef<HTMLDivElement>(null);
  const historyRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const themeBeforeHackerRef = useRef<Theme | null>(null);
  const deniedCountRef = useRef(0);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const focusOnOpenRef = useRef(false);
  const router = useRouter();
  const pathname = usePathname();

  const executeCommand = (cmd: string) => {
    const trimmedCmd = cmd.trim().toLowerCase();

    if (trimmedCmd === 'clear') {
      setHistory([]);
      return;
    }

    if (trimmedCmd === 'help') {
      setHistory(prev => [...prev, `$ ${cmd}`, commands.help]);
      return;
    }

    if (trimmedCmd === 'ls posts') {
      router.push('/');
      setHistory(prev => [...prev, `$ ${cmd}`, 'Navigating to posts...']);
      return;
    }

    if (trimmedCmd.startsWith('cat posts/') && trimmedCmd.endsWith('.md')) {
      const postId = trimmedCmd.replace('cat posts/', '').replace('.md', '');
      router.push(`/post/${postId}`);
      setHistory(prev => [...prev, `$ ${cmd}`, `Opening post: ${postId}`]);
      return;
    }

    if (trimmedCmd === 'cat about') {
      router.push('/about');
      setHistory(prev => [...prev, `$ ${cmd}`, 'Displaying about page...']);
      return;
    }

    if (trimmedCmd === 'cd talks') {
      router.push('/talks');
      setHistory(prev => [...prev, `$ ${cmd}`, 'Navigating to talks...']);
      return;
    }

    if (trimmedCmd === 'cd oss') {
      router.push('/oss');
      setHistory(prev => [...prev, `$ ${cmd}`, 'Navigating to open source...']);
      return;
    }

    if (trimmedCmd === 'cd uses') {
      router.push('/uses');
      setHistory(prev => [...prev, `$ ${cmd}`, 'Navigating to uses...']);
      return;
    }

    if (trimmedCmd === 'search') {
      setShowSearch(true);
      setHistory(prev => [...prev, `$ ${cmd}`, 'Opening search interface...']);
      return;
    }

    setHistory(prev => [...prev, `$ ${cmd}`, `Command not found: ${cmd}. Type 'help' for available commands.`]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      inputRef.current?.blur();
      return;
    }
    if (e.key === 'Enter' && command.trim()) {
      executeCommand(command);
      setCommand('');
      setHistoryIndex(-1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (historyIndex < history.length - 1) {
        const newIndex = historyIndex + 1;
        setHistoryIndex(newIndex);
        const commandFromHistory = history[history.length - 1 - newIndex];
        if (commandFromHistory?.startsWith('$ ')) {
          setCommand(commandFromHistory.slice(2));
        }
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        const commandFromHistory = history[history.length - 1 - newIndex];
        if (commandFromHistory?.startsWith('$ ')) {
          setCommand(commandFromHistory.slice(2));
        }
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setCommand('');
      }
    }
  };

  // Applies a theme to <html>; `persist` controls whether it becomes the saved preference.
  const applyTheme = (theme: Theme, persist: boolean) => {
    document.documentElement.setAttribute('data-theme', theme);
    setCurrentTheme(theme);
    if (persist) {
      try {
        localStorage.setItem('theme', theme);
      } catch {}
    }
  };

  const toggleHackerMode = () => {
    if (!showTerminal) {
      // Entering hacker mode - trigger matrix animation
      setMatrixTrigger(prev => prev + 1);
      // Hacker Mode is dark-only: switch for this session without overwriting the saved preference
      themeBeforeHackerRef.current = currentTheme;
      if (currentTheme !== 'dark') applyTheme('dark', false);
    } else {
      // Leaving hacker mode - restore whatever theme was active before
      const previousTheme = themeBeforeHackerRef.current;
      themeBeforeHackerRef.current = null;
      if (previousTheme && previousTheme !== currentTheme) applyTheme(previousTheme, false);
      setHackerToast(null);
    }
    focusOnOpenRef.current = !showTerminal;
    rememberHackerMode(!showTerminal);
    setShowTerminal(!showTerminal);
  };

  const showHackerThemeDenied = () => {
    const message = HACKER_THEME_DENIED[deniedCountRef.current % HACKER_THEME_DENIED.length];
    deniedCountRef.current += 1;
    setHackerToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setHackerToast(null), 3500);
  };

  const toggleTheme = () => {
    if (showTerminal) {
      showHackerThemeDenied();
      return;
    }
    applyTheme(currentTheme === 'dark' ? 'light' : 'dark', true);
  };

  // Initialize theme (and a Hacker Mode session, if one is active) on component mount
  useEffect(() => {
    let savedTheme: Theme = 'dark';
    let hackerSession = false;
    try {
      savedTheme = localStorage.getItem('theme') === 'light' ? 'light' : 'dark';
      hackerSession = sessionStorage.getItem(HACKER_SESSION_KEY) === '1';
    } catch {}
    // Browser storage is only readable after hydration, so syncing it into state on mount is intended.
    /* eslint-disable react-hooks/set-state-in-effect */
    if (hackerSession) {
      // Restore Hacker Mode quietly (no matrix rain, no focus steal) and keep it dark-only
      themeBeforeHackerRef.current = savedTheme;
      applyTheme('dark', false);
      setShowTerminal(true);
    } else {
      applyTheme(savedTheme, false);
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // Focus the prompt when Hacker Mode is opened from the toggle or the "/" shortcut
  useEffect(() => {
    if (showTerminal && focusOnOpenRef.current) {
      focusOnOpenRef.current = false;
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [showTerminal]);

  // "/" jumps to the terminal (opening Hacker Mode if needed), like a real shell
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return;
      e.preventDefault();
      if (showTerminal) inputRef.current?.focus({ preventScroll: true });
      else toggleHackerMode();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // Clear any pending toast timer on unmount
  useEffect(() => () => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
  }, []);

  // Reserve space at the bottom of the page for the fixed terminal (exposed as --terminal-offset)
  useEffect(() => {
    const root = document.documentElement;
    const el = terminalRef.current;
    if (!showTerminal || !el) {
      root.style.removeProperty('--terminal-offset');
      return;
    }
    const updateOffset = () => {
      const offset = Math.max(0, window.innerHeight - el.getBoundingClientRect().top);
      root.style.setProperty('--terminal-offset', `${Math.ceil(offset)}px`);
    };
    updateOffset();
    const observer = new ResizeObserver(updateOffset);
    observer.observe(el);
    window.addEventListener('resize', updateOffset);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateOffset);
      root.style.removeProperty('--terminal-offset');
    };
  }, [showTerminal]);

  // Keep the newest terminal output in view
  useEffect(() => {
    const el = historyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [history, showTerminal]);

  // The search panel opens under the nav; bring it into view when launched from the bottom terminal
  useEffect(() => {
    if (showSearch) searchRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [showSearch]);

  // Esc closes the search panel (the search input handles Esc itself; this covers focus elsewhere)
  useEffect(() => {
    if (!showSearch) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowSearch(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showSearch]);

  // Mobile menu: move focus into the panel, trap Tab inside it, close on Esc,
  // and hand focus back to the menu button when it closes.
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const panel = menuPanelRef.current;
    const menuButton = menuButtonRef.current;
    const focusables = () =>
      Array.from(panel?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? []);

    focusables()[0]?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setIsMobileMenuOpen(false);
        return;
      }
      if (e.key !== 'Tab') return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !panel?.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !panel?.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      // Only restore focus if it was inside the menu (not after a link navigated away)
      if (panel?.contains(document.activeElement) || document.activeElement === document.body) {
        menuButton?.focus({ preventScroll: true });
      }
    };
  }, [isMobileMenuOpen]);

  // Desktop nav: one amber bar that slides under the current page's link.
  // Positioned by measuring the DOM (no React state); the first placement skips the transition.
  useLayoutEffect(() => {
    const container = navLinksRef.current;
    const bar = navIndicatorRef.current;
    if (!container || !bar) return;

    const place = () => {
      const active = container.querySelector<HTMLElement>('a[aria-current="page"]');
      if (!active || container.offsetParent === null) {
        bar.style.opacity = '0';
        return;
      }
      bar.style.width = `${active.offsetWidth}px`;
      bar.style.transform = `translateX(${active.offsetLeft}px)`;
      bar.style.opacity = '1';
      if (!bar.classList.contains('nav-indicator--ready')) {
        // Enable sliding only after the first placement, on the next frame
        requestAnimationFrame(() => bar.classList.add('nav-indicator--ready'));
      }
    };

    place();
    // Re-measure when widths change (web font loading, window resize, desktop nav becoming visible)
    const observer = new ResizeObserver(place);
    observer.observe(container);
    return () => observer.disconnect();
  }, [pathname]);

  // Close mobile menu on route change (adjust state during render instead of in an effect)
  const [menuPathname, setMenuPathname] = useState(pathname);
  if (menuPathname !== pathname) {
    setMenuPathname(pathname);
    setIsMobileMenuOpen(false);
  }

  return (
    <div className="mb-8 relative">
      {/* Matrix Background */}
      <MatrixBackground trigger={matrixTrigger} />

      {/* Navigation Menu - Responsive with Hamburger */}
      <nav className="p-4 mb-6 bg-terminal-bg-secondary dark:bg-terminal-bg border-b border-terminal-border">
        {/* Desktop Navigation */}
        <div className="hidden lg:flex justify-between items-center gap-6">
          <BrandLogo />
          <div ref={navLinksRef} className="relative flex justify-center gap-6 flex-1">
            {/* Sliding current-page indicator */}
            <span ref={navIndicatorRef} className="nav-indicator" aria-hidden="true" />
            {NAV_ITEMS.map(({ href, label }) => {
              const active = isActivePath(pathname, href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={`nav-link relative font-mono text-sm transition-all duration-200 ${
                    active
                      ? 'text-terminal-accent font-semibold'
                      : 'dark:text-terminal-text hover:text-gray-600 dark:hover:text-terminal-accent hover:underline underline-offset-4 decoration-2 decoration-gray-800 dark:decoration-terminal-accent'
                  }`}
                >
                  {active && (
                    <span aria-hidden="true" className="absolute right-full mr-1.5 text-terminal-accent">❯</span>
                  )}
                  {label}
                </Link>
              );
            })}
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={toggleHackerMode}
              className="bg-terminal-accent hover:bg-terminal-accent/80 text-white transition-all duration-200 font-mono text-xs px-3 py-1 rounded border border-terminal-accent hover:border-terminal-accent/80 font-semibold"
            >
              H4CK3R M0D3 {showTerminal ? '0FF' : '0N'}
            </button>
            <button
              onClick={toggleTheme}
              className="text-terminal-accent hover:text-terminal-text transition-all duration-200 p-1 rounded ml-3"
              title={showTerminal ? 'Light Mode is unavailable in Hacker Mode' : `Switch to ${currentTheme === 'dark' ? 'Light' : 'Dark'} Mode`}
              aria-label={showTerminal ? 'Light Mode is unavailable in Hacker Mode' : `Switch to ${currentTheme === 'dark' ? 'Light' : 'Dark'} Mode`}
            >
              {currentTheme === 'dark' ? (
                <Sun className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Moon className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="flex lg:hidden justify-between items-center gap-3">
          <BrandLogo />
          <div className="flex items-center space-x-2">
            <button
              onClick={toggleTheme}
              className="text-terminal-accent hover:text-terminal-text transition-all duration-200 p-1 rounded"
              title={showTerminal ? 'Light Mode is unavailable in Hacker Mode' : `Switch to ${currentTheme === 'dark' ? 'Light' : 'Dark'} Mode`}
              aria-label={showTerminal ? 'Light Mode is unavailable in Hacker Mode' : `Switch to ${currentTheme === 'dark' ? 'Light' : 'Dark'} Mode`}
            >
              {currentTheme === 'dark' ? (
                <Sun className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Moon className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
            <button
              onClick={toggleHackerMode}
              className="bg-terminal-accent hover:bg-terminal-accent/80 text-white transition-all duration-200 font-mono text-xs px-2 py-1 rounded border border-terminal-accent hover:border-terminal-accent/80 font-semibold"
            >
              H4CK3R M0D3 {showTerminal ? '0FF' : '0N'}
            </button>
            <button
              ref={menuButtonRef}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-terminal-accent hover:text-terminal-text transition-all duration-200 p-2"
              aria-label="Toggle mobile menu"
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" aria-hidden="true" />
              ) : (
                <Menu className="w-6 h-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <div
              id="mobile-menu"
              ref={menuPanelRef}
              role="dialog"
              aria-modal="true"
              aria-label="Site navigation"
              className="absolute right-0 top-0 h-full w-64 bg-terminal-bg-secondary dark:bg-terminal-bg border-l border-terminal-border shadow-xl"
            >
              <div className="p-6">
                <div className="flex justify-end mb-8">
                  <button
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-terminal-accent hover:text-terminal-text transition-all duration-200"
                    aria-label="Close mobile menu"
                  >
                    <X className="w-6 h-6" aria-hidden="true" />
                  </button>
                </div>
                <nav className="space-y-6">
                  {NAV_ITEMS.map(({ href, mobileLabel }, index) => {
                    const active = isActivePath(pathname, href);
                    return (
                      <Link
                        key={href}
                        href={href}
                        aria-current={active ? 'page' : undefined}
                        className={`block font-mono text-lg py-2 transition-all duration-200 ${
                          index < NAV_ITEMS.length - 1 ? 'border-b border-terminal-border/30' : ''
                        } ${
                          active
                            ? 'text-terminal-accent font-semibold'
                            : 'dark:text-terminal-text hover:text-gray-600 dark:hover:text-terminal-accent'
                        }`}
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {active && <span aria-hidden="true" className="mr-2">❯</span>}
                        {mobileLabel}
                      </Link>
                    );
                  })}
                </nav>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Hacker Mode toast: Light Mode is blocked while Hacker Mode is on */}
      <div
        role="status"
        aria-live="polite"
        className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-2rem)] max-w-md pointer-events-none"
      >
        {hackerToast && (
          <div className="animate-fade-in bg-black/95 border border-terminal-accent rounded-lg px-4 py-3 font-mono text-xs text-terminal-accent [font-variant-ligatures:none] shadow-[0_0_24px_rgba(255,179,71,0.35)]">
            <div className="opacity-70 mb-1">$ theme --set light</div>
            <div className="leading-relaxed">
              <span className="font-bold">&gt;</span> {hackerToast}
            </div>
          </div>
        )}
      </div>

      {/* Terminal Interface - fixed to the bottom of the viewport, Hacker Mode only */}
      {showTerminal && (
        <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-3 pointer-events-none">
          <div ref={terminalRef} className="max-w-4xl mx-auto pointer-events-auto">
            <div className="bg-terminal-bg border-2 border-terminal-border shadow-2xl p-3 md:p-4 rounded-lg">
              {/* Terminal Header */}
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-terminal-border">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="ml-2 text-sm font-mono terminal-text">soubai@terminal</span>
                </div>
                <div className="text-xs terminal-text/60 font-mono flex items-center gap-2">
                  Interactive Shell
                  <span className="hidden sm:inline-flex items-center gap-1 text-terminal-text-secondary">
                    · press
                    <kbd className="px-1.5 py-0.5 rounded border border-terminal-border text-terminal-accent text-[10px] leading-none">/</kbd>
                  </span>
                </div>
              </div>

              {/* Terminal Content */}
              <div ref={historyRef} className="space-y-2 mb-3 max-h-28 md:max-h-36 overflow-y-auto font-mono text-sm">
                <div className="terminal-text/80 text-xs">
                  Welcome! Use commands or click navigation above.
                </div>

                {history.map((line, index) => (
                  <div key={index} className="leading-relaxed">
                    {line.startsWith('$ ') ? (
                      <div className="flex items-center gap-2">
                        <span className="command-prompt text-terminal-accent">❯</span>
                        <span className="terminal-text">{line.slice(2)}</span>
                      </div>
                    ) : (
                      <div className="pl-4 terminal-text/90 whitespace-pre-wrap text-sm">{line}</div>
                    )}
                  </div>
                ))}
              </div>

              {/* Command Input */}
              <div className="flex items-center font-mono border-t border-terminal-border pt-2">
                <span className="command-prompt mr-2 text-terminal-accent">❯</span>
                <input
                  ref={inputRef}
                  type="text"
                  value={command}
                  onChange={(e) => setCommand(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="command-input flex-1 bg-transparent outline-none text-sm"
                  placeholder="help, ls posts, cat about..."
                  aria-label="Terminal command"
                />
                <span className="terminal-cursor animate-pulse">_</span>
              </div>

              {/* Command hints */}
              <div className="hidden sm:block mt-2 text-xs terminal-text/50 font-mono text-center">
                Available commands: help, ls posts, cat posts/&lt;id&gt;.md, cat about, cd talks, cd oss, cd uses, search, clear
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto">
        {/* Search Interface */}
        {showSearch && (
          <div ref={searchRef} className="mt-6 scroll-mt-4">
            <SearchInterface onClose={() => setShowSearch(false)} />
            <div className="text-center mt-4">
              <button
                type="button"
                onClick={() => setShowSearch(false)}
                className="inline-flex items-center gap-2 text-terminal-accent hover:text-terminal-text transition-colors font-mono text-sm px-4 py-2 border border-terminal-accent/30 hover:border-terminal-accent rounded"
              >
                Close Search
                <kbd className="px-1.5 py-0.5 rounded border border-terminal-border text-[10px] leading-none text-terminal-text-secondary">Esc</kbd>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
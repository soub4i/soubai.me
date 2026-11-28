# UI/UX Refinement & Enhancement

## Overview

A set of refinements that improve consistency, usability and polish across the site while keeping its identity: the terminal aesthetic, the amber accent (`#ffb347` / `--terminal-accent`), Fira Code typography, and all existing features.

- **Branch:** `refinement_v2_meow` (created from `v2`)
- **Status:** implemented, not committed

This document describes the final state of each area, the files involved, and an implementation checklist.

### Context

| Area | Where it lives |
| --- | --- |
| Theme system | CSS variables in `styles/global.css` (`:root` = dark, `[data-theme="light"]` = light). `data-theme` is set on `<html>` by an inline script in `app/layout.tsx` and toggled in `components/CommandInterface.tsx` (saved in `localStorage.theme`). |
| Navigation | `components/CommandInterface.tsx` (desktop + mobile nav, theme toggle, Hacker Mode toggle), mounted once in `app/layout.tsx` |
| Hacker Mode | `showTerminal` state in `components/CommandInterface.tsx`; entering it triggers `components/MatrixBackground.tsx` and shows the interactive terminal |
| Pages | `app/HomePage.tsx` (home), `app/post/[slug]/page.tsx`, `app/talks/page.tsx`, `app/oss/page.tsx`, `app/about/page.tsx`, `app/uses/page.tsx` |

---

## Dependencies

| Package | Purpose |
| --- | --- |
| `lucide-react` | The single UI icon set (consistent stroke, `currentColor`) |
| `simple-icons` | Brand logos (YouTube, GitHub, X, languages, tools). CC0 SVG path data; only imported icons are bundled. Requires Node ≥ 22.18; Netlify's `NODE_VERSION = "22"` satisfies this. |
| `react`, `react-dom` `^19` | Upgraded from `^18`; Next.js 16 deprecates React 18. `@types/react` and `@types/react-dom` upgraded to `^19`. No code changes were needed (no `defaultProps`, `propTypes`, legacy `ReactDOM.render` or argument-less `useRef`). |
| `eslint` `^9` (dev) | Upgraded from `^8`; required by `eslint-config-next@16`. Resolves the peer conflict, so a plain `npm install` works without `--legacy-peer-deps`. |

---

## Shared building blocks

| Component | Role |
| --- | --- |
| `components/PageContainer.tsx` | One page width for every page (`max-w-6xl`, `px-4`, `pb-8`) |
| `components/Reveal.tsx` | Adds `is-visible` once an element scrolls into view; the animation itself lives in CSS (`.reveal`, `.crt-reveal`) |
| `components/BrandIcon.tsx` | Renders a simple-icons logo in `currentColor` and exposes the brand color as `--brand` for hover states |
| `components/Image.js` | Accepts an optional `style` override (backwards compatible), needed because it forces an inline `height: auto` |

The new reveal, hover and timeline animations respect `prefers-reduced-motion`. The only continuous animations are the slow signal pulse on the Talks timeline and terminal-style cursors and loaders (the brand cursor while decoding, the idle cursor on About, the homepage loader text).

- [x] `PageContainer`
- [x] `Reveal`
- [x] `BrandIcon`
- [x] `Image` style override

---

## 1. Icons instead of emojis

**Behavior**
- Every emoji in the interface is replaced. UI icons come from Lucide, sized to the surrounding text (`w-3.5`/`w-4`/`w-5`), `aria-hidden`, in `currentColor` or the amber accent.
- Brand marks (YouTube, GitHub, X, Facebook, Reddit, Google Slides, languages, tools) come from simple-icons through `BrandIcon`.
- Terminal typography that is part of the identity is kept: the `❯` prompt, `•` separators and the matrix-rain glyphs.
- Emojis inside article markdown are content and are unchanged.

**Files**
`app/post/[slug]/page.tsx`, `app/error.tsx`, `components/CommandInterface.tsx`, `components/SocialShare.tsx`, `components/TerminalBio.tsx`, `components/CommitCard.tsx`, `components/TalkCard.tsx`, `components/RepoCard.tsx`, `app/uses/page.tsx`, `components/BackToTop.tsx`, `components/ArticleImage.tsx`

- [x] Replace emojis in the post page, error page, navigation, share block and TerminalBio
- [x] Brand logos via simple-icons
- [x] No emoji left in `app/` or `components/`

---

## 2. Navigation and branding

**Behavior**
- The name **soubai** sits at the far left of the nav (desktop and mobile). It is a button, not a link: clicking it replays the animation and stays on the current page.
- On load it starts as `$!@:;?`, scrambles through glyphs and decodes left to right into `soubai` over about 2.6 s with a blinking cursor, then stays on `soubai`. Clicking the logo replays the animation; clicking mid-animation restarts it.
- The first frame is deterministic (no hydration mismatch); a single `setInterval` is cleared on completion and on unmount; monospace characters prevent layout shift; `prefers-reduced-motion` shows the final name immediately; `aria-label="soubai (replay logo animation)"`.
- Mobile: the hamburger button sits in the right-hand group (the menu slides in from the right), leaving the far left for the brand.
- The theme toggle and menu buttons use Lucide icons (`Sun`/`Moon`, `Menu`/`X`) with `aria-label`s.
- **Current page:** the nav marks the page being viewed. On desktop the link turns amber and bold, a `❯` prompt appears before it (positioned outside the text so links do not shift), and a glowing amber bar sits underneath. The bar is a single element that slides from the previous link to the new one on navigation (0.5 s, symmetric ease-in-out so the travel is visible) (it is placed directly on page load, re-measures on resize and font load, and jumps instead of sliding with `prefers-reduced-motion`). In the mobile menu the item turns amber with a `❯` prefix. The link gets `aria-current="page"`. Articles (`/post/...`) mark HOME, where they are listed. Both menus are generated from one `NAV_ITEMS` list.
- **Mobile menu accessibility:**
  - The menu button exposes `aria-expanded` and `aria-controls="mobile-menu"`.
  - The panel is a `role="dialog"` with `aria-modal="true"` and `aria-label="Site navigation"`.
  - Opening it moves focus to its first control, and Tab / Shift+Tab are trapped inside the panel.
  - `Esc` closes it and returns focus to the menu button (focus is not pulled back after a link navigates away).
  - Route changes close it by adjusting state during render.

**Files**
`components/BrandLogo.tsx` (new), `components/CommandInterface.tsx`

- [x] `BrandLogo` decode animation
- [x] Replay on click
- [x] Far left of desktop and mobile nav
- [x] Reduced-motion support
- [x] Mobile menu: `aria-expanded`, dialog semantics, focus trap, `Esc` to close, focus return
- [x] Current page indicated in desktop and mobile nav (`aria-current`)
- [x] Sliding indicator bar on desktop

---

## 3. Theme and Hacker Mode

### 3.1 Light Mode is unavailable in Hacker Mode
- While Hacker Mode is on, the theme is always dark. Entering it from Light Mode switches to dark without overwriting the saved preference (`localStorage.theme`); leaving it restores the previous theme.
- Clicking the theme toggle in Hacker Mode changes nothing and shows a toast instead (amber on black, monospace, ligatures off, `role="status"`, auto-dismiss after 3.5 s). It rotates three messages, e.g. `ACCESS DENIED: light_mode.exe not found. Hackers photosynthesize in the dark.`
- `data-theme`, React state and the toggle icon always agree.

### 3.2 Terminal fixed to the bottom
- The terminal is `position: fixed` at the bottom of the viewport (centered, `max-w-4xl`) and stays visible while scrolling.
- Its measured height (`ResizeObserver`) is exposed as `--terminal-offset`; the body gets matching bottom padding, so all content stays reachable above it.
- It is compact: shorter history that auto-scrolls to the newest line; the command hint line is hidden on small screens.
- It renders only in Hacker Mode; when off, it is removed and the offset resets to `0`.
- All commands, ↑/↓ history and `clear` work as before; `search` opens the search panel under the nav and scrolls it into view.

### 3.3 Search panel
- Opened by typing `search` in the terminal; appears under the nav and scrolls into view (`components/SearchInterface.tsx`).
- Uses the theme tokens (`terminal-bg-secondary`, `terminal-border`, `terminal-text`, `terminal-text-secondary`, accent) instead of fixed white/gray colors; post categories use an accent badge, talks a neutral outlined one.
- The input is focused when the panel opens. `Esc` closes the panel from the input or from anywhere else on the page; the close button shows an `Esc` hint.
- Talk results link to `/talks`, since there are no per-talk pages (`/talks/<slug>` was a 404).
- "No results found" only appears after a search has run for the current query, not while typing.

### 3.4 Session memory and keyboard
- Hacker Mode is stored in `sessionStorage` and restored on reload quietly (no matrix rain, no focus steal). The inline script in `app/layout.tsx` applies dark before paint when a session is active, so there is no light flash. Closing the tab ends the session.
- Opening Hacker Mode focuses the prompt.
- `/` (outside form fields) focuses the prompt, opening Hacker Mode first if needed; `Esc` releases focus. The terminal header shows a `press /` hint on larger screens.

**Files**
`components/CommandInterface.tsx`, `components/SearchInterface.tsx`, `app/layout.tsx`, `styles/global.css`

- [x] Dark-only Hacker Mode without overwriting the saved preference
- [x] Blocked toggle shows the hacker toast
- [x] Fixed bottom terminal with `--terminal-offset` and body padding
- [x] Terminal only in Hacker Mode; layout unaffected otherwise
- [x] Commands, history and search preserved
- [x] `sessionStorage` persistence with pre-paint dark theme
- [x] Focus on open, `/` shortcut, `Esc`
- [x] Search panel: theme tokens, focused input, `Esc` to close, valid talk links

---

## 4. Back-to-top button

**Behavior**
- After about 120 px of scrolling, a button appears on the right edge.
- From the `md` breakpoint (768 px) up, it travels down the viewport in step with the scroll position, like a scrollbar thumb.
- Below 768 px there is no side gutter to travel in, so it stays in the bottom-right corner and never sweeps over content.
- Clicking it smoothly scrolls to the top (instant with `prefers-reduced-motion`). Hover shows a `$ cd ~` label, lifts the icon and adds an amber glow; keyboard focus shows a ring.
- Its track ends above the Hacker Mode terminal (follows `--terminal-offset`). It recalculates on resize and when the page height changes (infinite scroll, images loading).

**Files**
`components/BackToTop.tsx` (new), `app/layout.tsx` (mounted once), `styles/global.css` (`.scroll-rider`)

- [x] Scroll-tracking position on wide screens
- [x] Fixed bottom-right corner on small screens
- [x] Smooth scroll with reduced-motion fallback
- [x] Hover, focus and label states
- [x] Stays above the Hacker Mode terminal

---

## 5. Page width

Every page uses the same width as the homepage content through `PageContainer`, so content edges line up when moving between pages.

**Files**
`app/HomePage.tsx`, `app/post/[slug]/page.tsx`, `app/talks/page.tsx`, `app/oss/page.tsx`, `app/about/page.tsx`, `app/uses/page.tsx`

- [x] Apply `PageContainer` to all pages

---

## 6. Homepage: `git log --graph --decorate`

**Behavior**
- A header prompt `soubai@terminal:~$ git log --graph --decorate`, followed by one amber rail where every post is a commit node, newest first.
- **Commit card:** a stable 7-character hash derived from the slug (FNV-1a), git-style decorations `(HEAD -> main, <category>)` in git's colors (HEAD cyan, branch green, tag amber; darker variants in light mode), the title as the commit message, date, read time and tags, and the description as the commit body (3 lines, 4 for HEAD).
- **HEAD (newest post):** a larger card with a filled node, an accent border and a full-color image.
- **Thumbnails:** one size for every non-HEAD post (16:9, `object-fit: cover`), on the right on desktop and on top on mobile; tinted at rest, full color with a slight zoom on hover.
- **Year tags:** a diamond node with `tag: v<year>` at the start of each year.
- **Hover:** the node fills and glows, and the rail lights up from the top of the log to the hovered commit (CSS `:has()`, no JavaScript).
- **Whole card clickable:** the title link is stretched over the card (`::after`); the thumbnail ignores pointer events so clicks reach the link. There is still one link per card for keyboard navigation and screen readers.
- **Infinite scroll:** unchanged logic. The loader reads `git log --skip=N ...` on a dashed rail; the end shows `(end of history, N commits)`.

**Files**
`components/CommitCard.tsx` (new: `CommitCard`, `YearTag`, `shortHash`), `app/HomePage.tsx`, `styles/global.css`

- [x] Commit card, year tags, stable hashes
- [x] Rail, nodes and hover path
- [x] HEAD featured card
- [x] Uniform thumbnails (side on desktop, top on mobile)
- [x] Whole card clickable
- [x] In-character loader and end of history

---

## 7. Article page

**Behavior**
- **Images:** every image (the hero and the images in the post body) uses one frame: 16:9, up to 768 px wide, centered and rounded. The whole picture is visible (`object-contain`) over a blurred copy of itself, so diagrams and screenshots are never cropped. Clicking opens the original at full size. The markup is inline-only, so it is valid inside markdown paragraphs.
- **Share block:** a `$ share --post` prompt followed by outlined chips with logos (X, Facebook, Reddit; a typographic `in` mark for LinkedIn, which simple-icons does not ship) and a Copy Link chip (check icon and "Copied!"). Chips are neutral at rest and take the platform color on hover.
- Metadata (date, category, tags, read time) and the previous/next links use Lucide icons.

**Files**
`components/ArticleImage.tsx` (new), `components/SocialShare.tsx`, `app/post/[slug]/page.tsx`

- [x] `ArticleImage` frame for hero and markdown images
- [x] Share block redesign
- [x] Metadata and navigation icons

---

## 8. Talks: broadcast timeline

**Behavior**
- Talks sit on a vertical "signal" rail with a slow pulse travelling down it and a static glowing node per talk.
- Each card switches on like a CRT screen when it scrolls into view.
- Thumbnails: 16:9 with scanlines, a `CH.xx` badge and an amber tint at rest; on hover a short glitch, full color and a YouTube play mark. The image side alternates on large screens.
- Links are icon buttons with `❯ <label>` tooltips and `aria-label`s: the YouTube logo (instead of "Watch on YouTube"), Google Slides, GitHub (demos) and a globe (conference pages).
- Both talk sources (the list in the page and `content/talks/*.md`) are normalized into one `Talk` shape.
- **Thumbnail fallback:** some videos have no `maxresdefault` thumbnail, and YouTube returns a 120×90 grey placeholder instead of an error. `TalkThumbImage` detects the placeholder (or an error) and steps down `maxresdefault` → `sddefault` → `hqdefault`.
- **Data:** "Workshop: Getting Started with Waypoint" links to https://www.youtube.com/watch?v=c4R_Vz0-QlE ("Your Way to Waypoint"); it previously pointed to the web components talk. The same video is also used by the "Your Way to Waypoint (HashiTalks: Africa)" entry.

**Files**
`components/TalkCard.tsx` (new), `components/TalkThumbImage.tsx` (new), `app/talks/page.tsx`, `styles/global.css`

- [x] Timeline rail, nodes, CRT reveal
- [x] Thumbnail effects and fallback
- [x] Logo buttons with tooltips
- [x] Waypoint workshop video link

---

## 9. Open source: repo windows

**Behavior**
- An intro sentence ending in a clickable chip with the GitHub logo and `@<owner>`, and a `$ gh repo list <owner> (N repositories)` summary line.
- A responsive grid (two columns from `md`) of mini terminal windows, one per repository:
  - a title bar with window dots, a `~/oss/<repo>` path and the GitHub logo
  - the repository name and description
  - the language with its logo (near-black brand colors such as Rust's fall back to the text color), stars as an ASCII meter (`█░`) relative to the most-starred repository that fills cell by cell on reveal, and the last update
  - a `$ git clone <url>` line that types in on hover (shown in full on touch devices)
  - the whole card links to the repository; lift and glow on hover
- The footer "Reach out on GitHub!" links to https://github.com/soub4i with the GitHub logo.

**Files**
`components/RepoCard.tsx` (new), `app/oss/page.tsx`, `styles/global.css`

- [x] Intro chip and summary line
- [x] `RepoCard` grid with meter, language logos and clone line
- [x] Whole card clickable
- [x] Footer GitHub link

---

## 10. About: terminal session

The text is unchanged; only the presentation changes, as a sequence of shell commands:
- `neofetch`: ASCII art, a `soubai@terminal` header with the role line, key/value system info, and neofetch-style color blocks (a normal and a bright row, animated in, with a hover lift).
- `bat bio.md`: a file header and a line-numbered gutter around the three paragraphs.
- `tree ~/skills`: the six skill groups as a directory tree (`6 directories, 30 files`).
- An idle prompt with a cursor. Sections fade in on scroll.

**Files**
`app/about/page.tsx`, `styles/global.css`

- [x] `neofetch`, `bat` and `tree` presentation with identical text

---

## 11. Uses

- Same structure and text. Each row shows logos for its items (simple-icons; Lucide fallbacks for Keychron, Logitech, VS Code and AWS, which simple-icons does not ship). Logos are monochrome at rest and take the brand color on hover.
- The "Last updated / This setup evolves over time. Check back for updates!" footer is kept with top spacing only, so no empty space is left at the bottom of the card.
- "Last updated" shows a fixed date (`LAST_UPDATED` at the top of `app/uses/page.tsx`, rendered in a `<time>` element) instead of the build date, which changed on every deploy. Update the constant when the setup changes.

**Files**
`app/uses/page.tsx`

- [x] Data-driven rows with logo chips
- [x] Footer kept, bottom spacing removed
- [x] Fixed "Last updated" date

---

## 12. Fixes

| Issue | Cause | Fix |
| --- | --- | --- |
| Every article returned 404 | Next.js 15+ passes route `params` as a Promise; `params.slug` was `undefined`, so `notFound()` ran for every post (static export included) | `await params` in `app/post/[slug]/page.tsx` and its `generateMetadata` |
| All 50 images inside post bodies were broken | Markdown uses root-relative paths (`media/x.png`), which resolved to `/post/<slug>/media/...` | The markdown `img` renderer resolves relative paths from `/` |
| Homepage images had inconsistent heights | `Image.js` forced an inline `height: auto` that overrode the card's height | `Image` accepts a `style` override |
| Two talk thumbnails were blank | Missing `maxresdefault` thumbnails served as a grey placeholder | `TalkThumbImage` fallback chain |
| Waypoint workshop opened the wrong video | The entry used the web components talk's video ID (`plsrbwBxR74`) | Link and thumbnail now use `c4R_Vz0-QlE` |
| Talk search results opened a 404 | Results linked to `/talks/<slug>`, which does not exist | Talk results link to `/talks` |
| `/uses` "Last updated" changed on every deploy | It printed `new Date()` at build time | A fixed `LAST_UPDATED` date |
| `npm run lint` failed | Next.js 16 removed `next lint`; `eslint-config-next@16` requires ESLint 9 and the flat config | See [Linting](#13-linting) |

- [x] Post pages render
- [x] In-body images load
- [x] Consistent homepage thumbnails
- [x] Talk thumbnails fall back
- [x] Waypoint workshop video
- [x] Lint runs and passes

---

## 13. Linting

**Setup**
- `eslint` upgraded to `^9`; `.eslintrc.json` replaced by `eslint.config.mjs` (flat config) extending `eslint-config-next/core-web-vitals` (the same rule set as before).
- `npm run lint` runs `eslint .`. Ignored: `.next/`, `out/`, `node_modules/`, `public/`, `next-env.d.ts`.
- `@next/next/no-img-element` is off: the site is a static export with `images.unoptimized: true`, so `next/image` adds no optimization and plain lazy-loaded `<img>` is intentional.

**Code changes for the React Hooks rules in the Next.js 16 config**

| File | Change |
| --- | --- |
| `app/HomePage.tsx` | The visible post list is derived from `page` instead of mirrored in state; the IntersectionObserver callback lives inside its effect. |
| `components/BrandLogo.tsx` | The replay reset happens in the click handler; reduced motion settles on the first timer tick. No synchronous state updates in the effect. |
| `components/MatrixBackground.tsx` | Random characters and positions are generated once per run in a lazy `useState` initializer (remounted with `key={trigger}`) instead of calling `Math.random()` during render. Visuals unchanged. |
| `components/Reveal.tsx` | Removed the synchronous fallback for browsers without IntersectionObserver. |
| `components/CommandInterface.tsx` | The mobile menu closes on route change by adjusting state during render instead of in an effect. Restoring theme/Hacker Mode from browser storage on mount keeps a scoped, commented rule exception (storage is only readable after hydration). |
| `components/TerminalBio.tsx` | The constant command list moved to module scope (fixes a missing-dependency warning). |
| `site.config.js` | The default export is a named constant. |

- [x] ESLint 9 + flat config
- [x] `lint` script uses `eslint .`
- [x] Fix all errors and warnings (0 problems)

---

## Verification

- [x] `tsc --noEmit` passes
- [x] `npm run lint` passes with 0 problems
- [x] `npm install` resolves without `--legacy-peer-deps`
- [x] React 19: typecheck, lint and build pass; the React 18 deprecation warning is gone; no console errors or hydration warnings on any page
- [x] `next build` passes (static export). It was run directly rather than through `npm run build`, whose prebuild step regenerates the tracked `public/feed.xml`, `public/search-index.json` and OSS data.
- [x] Automated headless Chrome checks against the exported site at 1280 px, 820 px and 390 px (80 checks), covering:
  - **Branding:** the logo animation on load and on click, no navigation on click, and its position
  - **Homepage:** the git log structure, unique hashes, uniform thumbnails, the hover path and clickable cards
  - **Back-to-top:** movement on desktop, the fixed corner on mobile, and scroll-to-top
  - **Search panel:** focus on open, theme colors, result links, no premature "no results", `Esc` from the input and from the page
  - **Current page in nav:** one `aria-current` link per page, HOME on articles, the mobile menu, and the bar placed on load then sliding between links
  - **Mobile menu:** `aria-expanded`, dialog semantics, focus moved inside, Tab / Shift+Tab trap, `Esc` with focus return
  - **Hacker Mode:** the matrix rain, the theme lock and toast, the fixed terminal and reserved space, session restore and the `/` shortcut, and commands
  - **Page width:** equal width on every page
  - **Article page:** post rendering, image frame size, all images loading, and the share block
  - **Talks:** the reveal, real thumbnails, the Waypoint link and static nodes
  - **Open source:** cards linking to their repositories
  - **About:** identical text
  - **Uses:** logos and footer
  - **Layout:** no horizontal overflow on mobile and tablet

---

## Known issues and follow-ups

These are outside the scope of the changes above and are not implemented. Emojis in article headings are content and are kept intentionally.

| Item | Notes |
| --- | --- |
| Utility classes with no effect | Classes such as `terminal-accent`, `terminal-text/60` and `border-terminal-border/30` are not real Tailwind utilities (or cannot take an opacity modifier because the color is a CSS variable), so some intended colors, opacities and divider colors do not apply. |
| `dark:` variants follow the OS | Tailwind's default `darkMode` is `media`, so `dark:` classes ignore the site's theme toggle. |
| Accent color fixed in Tailwind | `text-terminal-accent` is hard-coded to `#ffb347` instead of `var(--terminal-accent)`, giving low contrast in light mode. |
| Reduced motion | The matrix rain and blinking cursors do not respect `prefers-reduced-motion`. |

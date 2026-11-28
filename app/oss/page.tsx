import type { Metadata } from 'next'
import { getProjects } from 'utils/oss'
import { siGithub } from 'simple-icons'
import BrandIcon from 'components/BrandIcon'
import PageContainer from 'components/PageContainer'
import RepoCard, { type Repo } from 'components/RepoCard'

// Mock GitHub data - in production, this would come from GitHub API
const mockRepoData: Record<string, { description: string; stars: number; language: string; updated: string }> = {
  'gh-relay': {
    description: 'Share a private GitHub repo with anyone, no collaborator invite, no paid seat, no cleanup.',
    stars: 82,
    language: 'Go',
    updated: '2026-05-18'
  },
  'lazystripe': {
    description: 'Lazystripe is a powerful Terminal UI (TUI) for Stripe, designed for developers who want to manage their balances, customers, and transactions without leaving the command line.',
    stars: 17,
    language: 'Go',
    updated: '2026-02-25'
  },
  'lghnay': {
    description: 'a robust SMS forwarding system designed for scenarios where you need to monitor SMS messages remotely. Whether you\'re tracking verification codes, monitoring alert systems, or simply need remote access to SMS messages, this project provides a complete end-to-end solution.',
    stars: 35,
    language: 'Rust',
    updated: '2026-04-13'
  },
  'kubestatus-operator': {
    description: 'kubestatus operator',
    stars: 52,
    language: 'Go',
    updated: '2026-03-05'
  },
  'hermes-ci': {
    description: 'Hermes CI is an open-source continuous integration platform',
    stars: 26,
    language: 'Vue',
    updated: '2025-10-07'
  },
  'react-spotifycode': {
    description: 'React library for Spotify codes',
    stars: 11,
    language: 'TypeScript',
    updated: '2022-10-20'
  },
  'spotify-js': {
    description: 'Spotify.js is Universal wrapper for Spotify web API',
    stars: 21,
    language: 'JavaScript',
    updated: '2022-01-26'
  },
  'use-wikipedia': {
    description: 'A hook to help you to query a Wikipedia search API',
    stars: 6,
    language: 'JavaScript',
    updated: '2023-04-02'
  },
  'web-merge': {
    description: 'Declarative client-side web fragment merger using web component APIs',
    stars: 25,
    language: 'JavaScript',
    updated: '2023-03-02'
  },
  'moroccan-git': {
    description: 'A collection of Moroccan aliases for Git workflow.',
    stars: 72,
    language: 'JavaScript',
    updated: '2026-05-02'
  },
  'figma-tailwindcss-config-plugin': {
    description: 'Figma plugin to generate a configuration file for Tailwindcss framework',
    stars: 14,
    language: 'JavaScript',
    updated: '2025-06-16'
  }
};

export const metadata: Metadata = {
  title: 'Open Source',
  description: 'Open source projects and contributions by Abderrahim SOUBAI-ELIDRISI',
}

export default function OSS() {
  const projectData = getProjects() as { owner: string; repos: string[]; slug: string };
  const { owner, repos } = projectData;
  const projects: Repo[] = (repos || []).map((name) => ({
    name,
    url: `https://github.com/${owner}/${name}`,
    ...(mockRepoData[name] || { description: 'No description available', stars: 0, language: 'Unknown', updated: 'Unknown' }),
  }));
  const maxStars = Math.max(0, ...projects.map((p) => p.stars));

  return (
    <PageContainer>
      <div className="bg-terminal-bg-secondary border-2 border-terminal-border shadow-lg p-4 md:p-6 rounded-lg">
        <div className="flex items-center gap-2 mb-6">
          <span className="command-prompt">soubai@terminal:~$</span>
          <span className="text-terminal-text">ls oss/</span>
        </div>

        <h1 className="text-xl md:text-2xl font-bold mb-6 md:mb-8 terminal-accent font-mono">
          Open Source Projects
        </h1>

        <div className="mb-6">
          <p className="terminal-text">
            Here are some of my open source projects and contributions on{' '}
            <a
              href={`https://github.com/${owner}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`@${owner} on GitHub`}
              className="inline-flex items-center gap-1.5 align-bottom rounded-md border border-terminal-accent/30 bg-terminal-bg/60 px-2 py-0.5 font-mono text-sm text-terminal-accent transition-all duration-200 hover:-translate-y-0.5 hover:border-terminal-accent hover:shadow-[0_0_14px_var(--terminal-shadow)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terminal-accent"
            >
              <BrandIcon icon={siGithub} className="w-4 h-4" />
              @{owner}
            </a>
            .
          </p>
        </div>

        {projects.length > 0 ? (
          <>
            <div className="mb-4 font-mono text-xs md:text-sm text-terminal-text-secondary">
              <span className="text-terminal-accent">$</span> gh repo list {owner}
              <span className="ml-2 opacity-70">({projects.length} repositories)</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
              {projects.map((repo, index) => (
                <RepoCard key={repo.name} repo={repo} index={index} maxStars={maxStars} />
              ))}
            </div>
          </>
        ) : (
          <div className="terminal-border border rounded p-4">
            <p className="terminal-text/60 font-mono text-sm">
              No projects found. Check back later!
            </p>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-terminal-border/30">
          <p className="terminal-text/60 text-sm font-mono text-center">
            Want to contribute or collaborate? Reach out on{' '}
            <a
              href="https://github.com/soub4i"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 align-middle text-terminal-accent hover:underline underline-offset-4 decoration-terminal-accent transition-colors"
            >
              <BrandIcon icon={siGithub} className="w-4 h-4" />
              GitHub
            </a>
            !
          </p>
        </div>
      </div>
    </PageContainer>
  );
}
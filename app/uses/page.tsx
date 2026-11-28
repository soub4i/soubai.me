import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Cloud, Code, Keyboard, Mouse } from 'lucide-react'
import {
  siAnsible, siApple, siArchlinux, siDell, siDocker, siElasticsearch, siElasticstack, siGit, siGithub,
  siGithubactions, siGo, siGrafana, siHyprland, siKubernetes, siMongodb, siNeovim, siNetlify, siNodedotjs,
  siPostgresql, siPrometheus, siRedis, siStarship, siTerraform, siTypescript, siVercel,
  type SimpleIcon,
} from 'simple-icons'
import BrandIcon from 'components/BrandIcon'
import PageContainer from 'components/PageContainer'

export const metadata: Metadata = {
  title: 'Uses | What I Use',
  description: 'Hardware and software setup used by Abderrahim SOUBAI-ELIDRISI',
}

// A logo is either a simple-icons brand mark or a Lucide icon (for brands simple-icons does not ship).
type Logo = { name: string; brand: SimpleIcon } | { name: string; icon: ReactNode }

interface UseItem {
  label: string
  value: string
  logos: Logo[]
}

// When this setup was last changed. Update it when the list below changes
// (it used to print the build date, which changed on every deploy).
const LAST_UPDATED = '2026-11-28'

const lucide = (Icon: typeof Cloud) => <Icon className="w-4 h-4" strokeWidth={2} aria-hidden="true" />

const sections: { title: string; items: UseItem[] }[] = [
  {
    title: 'Hardware',
    items: [
      { label: 'Primary Machine', value: 'macOS M4', logos: [{ name: 'Apple', brand: siApple }] },
      { label: 'Secondary Machine', value: 'Dell XPS 13 (Arch Linux)', logos: [{ name: 'Dell', brand: siDell }, { name: 'Arch Linux', brand: siArchlinux }] },
      { label: 'Keyboard', value: 'Keychron K6 Pro', logos: [{ name: 'Keyboard', icon: lucide(Keyboard) }] },
      { label: 'Mouse', value: 'Logitech MX Master', logos: [{ name: 'Mouse', icon: lucide(Mouse) }] },
    ],
  },
  {
    title: 'Development Tools',
    items: [
      { label: 'Editor', value: 'AstroVim & VSCode', logos: [{ name: 'Neovim', brand: siNeovim }, { name: 'VSCode', icon: lucide(Code) }] },
      { label: 'Language', value: 'Go, Node.js, TypeScript', logos: [{ name: 'Go', brand: siGo }, { name: 'Node.js', brand: siNodedotjs }, { name: 'TypeScript', brand: siTypescript }] },
      { label: 'Shell Prompt', value: 'Starship', logos: [{ name: 'Starship', brand: siStarship }] },
      { label: 'Window Manager', value: 'Hyprland (custom rice)', logos: [{ name: 'Hyprland', brand: siHyprland }] },
    ],
  },
  {
    title: 'Additional Tools & Software',
    items: [
      { label: 'Version Control', value: 'Git, GitHub CLI, GitHub Actions', logos: [{ name: 'Git', brand: siGit }, { name: 'GitHub', brand: siGithub }, { name: 'GitHub Actions', brand: siGithubactions }] },
      { label: 'Databases', value: 'PostgreSQL, MongoDB, Redis, Elasticsearch', logos: [{ name: 'PostgreSQL', brand: siPostgresql }, { name: 'MongoDB', brand: siMongodb }, { name: 'Redis', brand: siRedis }, { name: 'Elasticsearch', brand: siElasticsearch }] },
      { label: 'Cloud Platforms', value: 'AWS, Vercel, Netlify, Docker', logos: [{ name: 'AWS', icon: lucide(Cloud) }, { name: 'Vercel', brand: siVercel }, { name: 'Netlify', brand: siNetlify }, { name: 'Docker', brand: siDocker }] },
      { label: 'Monitoring', value: 'Prometheus, Grafana, ELK Stack', logos: [{ name: 'Prometheus', brand: siPrometheus }, { name: 'Grafana', brand: siGrafana }, { name: 'ELK Stack', brand: siElasticstack }] },
      { label: 'Infrastructure', value: 'Terraform, Ansible, Kubernetes', logos: [{ name: 'Terraform', brand: siTerraform }, { name: 'Ansible', brand: siAnsible }, { name: 'Kubernetes', brand: siKubernetes }] },
    ],
  },
]

function LogoChip({ logo }: { logo: Logo }) {
  return (
    <span
      title={logo.name}
      className="inline-flex items-center justify-center w-7 h-7 rounded-md border border-terminal-border bg-terminal-bg text-terminal-text-secondary transition-all duration-200 hover:-translate-y-0.5 hover:border-terminal-accent hover:text-[color:var(--brand,#ffb347)]"
      style={'brand' in logo ? ({ '--brand': `#${logo.brand.hex}` } as React.CSSProperties) : undefined}
    >
      {'brand' in logo ? <BrandIcon icon={logo.brand} className="w-4 h-4" /> : logo.icon}
      <span className="sr-only">{logo.name}</span>
    </span>
  )
}

export default function Uses() {
  return (
    <PageContainer>
      <div className="bg-terminal-bg-secondary border-2 border-terminal-border shadow-lg p-6 rounded-lg">
        <div className="flex items-center gap-2 mb-6">
          <span className="command-prompt">soubai@terminal:~$</span>
          <span className="text-terminal-text">cat uses.md</span>
        </div>

        <h1 className="text-xl md:text-2xl font-bold mb-6 md:mb-8 terminal-accent font-mono">
          /uses - Hardware & Software Setup
        </h1>

        <div className="space-y-8">
          {sections.map((section) => (
            <section key={section.title} className="border border-terminal-border rounded-lg p-4 md:p-6 bg-terminal-bg-secondary/50">
              <h2 className="text-lg md:text-xl font-bold mb-3 md:mb-4 terminal-accent font-mono flex items-center gap-2">
                <span className="text-terminal-text/60">#</span>
                {section.title}
              </h2>

              <div className="space-y-3 md:space-y-4 font-mono">
                {section.items.map((item, index) => (
                  <div
                    key={item.label}
                    className={`flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 py-2 ${
                      index < section.items.length - 1 ? 'border-b border-terminal-border/30' : ''
                    }`}
                  >
                    <span className="terminal-text text-sm md:text-base">{item.label}</span>
                    <span className="flex flex-wrap items-center gap-3 sm:justify-end">
                      <span className="flex items-center gap-1.5">
                        {item.logos.map((logo) => (
                          <LogoChip key={logo.name} logo={logo} />
                        ))}
                      </span>
                      <span className="terminal-accent text-sm md:text-base break-words">{item.value}</span>
                    </span>
                  </div>
                ))}
              </div>
            </section>
          ))}

          {/* Footer (no bottom padding: the card's own padding already closes it) */}
          <div className="text-center pt-8 border-t border-terminal-border/30">
            <p className="terminal-text/60 font-mono text-sm">
              Last updated:{' '}
              <time dateTime={LAST_UPDATED}>
                {new Date(`${LAST_UPDATED}T00:00:00Z`).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  timeZone: 'UTC',
                })}
              </time>
            </p>
            <p className="terminal-text/40 font-mono text-xs mt-2">
              This setup evolves over time. Check back for updates!
            </p>
          </div>
        </div>
      </div>
    </PageContainer>
  )
}

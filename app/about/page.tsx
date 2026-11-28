import type { Metadata } from 'next'
import type { CSSProperties, ReactNode } from 'react'
import TerminalBio from 'components/TerminalBio'
import PageContainer from 'components/PageContainer'
import Reveal from 'components/Reveal'

export const metadata: Metadata = {
  title: 'About',
  description: 'About Abderrahim SOUBAI-ELIDRISI - Software Engineer',
}

const ASCII_ART = `       .---.
      /     \\
     | () () |
      \\  ^  /
       |||||
       |||||
     =========
    /         \\
   |           |
    \\         /
     '-------'
      |     |
      |     |
      |     |
      |     |
      '-----'`

const SYSTEM_INFO: [string, string][] = [
  ['OS', 'Abderrahim Soubai-Elidrisi'],
  ['Host', 'Marrakech/Dublin'],
  ['Kernel', 'Cloud-Native & SRE'],
  ['Uptime', '10+ years in Tech'],
  ['Shell', 'Kubernetes & AWS'],
  ['WM', 'Distributed Systems'],
]

// neofetch prints the 8 terminal colors twice: normal, then bright.
const COLOR_ROWS = [
  ['bg-red-500', 'bg-yellow-500', 'bg-green-500', 'bg-blue-500', 'bg-purple-500', 'bg-cyan-500', 'bg-terminal-accent', 'bg-gray-500'],
  ['bg-red-400', 'bg-yellow-300', 'bg-green-400', 'bg-blue-400', 'bg-purple-400', 'bg-cyan-400', 'bg-amber-200', 'bg-gray-300'],
]

const BIO: ReactNode[] = [
  <>Abderrahim Soubai-Elidrisi is a seasoned Software and Platform Engineer with over a decade of experience in the tech industry. Currently based in Dublin, Ireland, he serves as a Platform Engineer at IBM, where he focuses on designing cloud-native infrastructure, Site Reliability Engineering (SRE) practices, and distributed systems. His professional journey has seen him evolve from a background in Android and back-end development into technical leadership roles, where he has successfully steered large-scale projects ranging from complex banking systems to AWS-driven DevOps and CI/CD architectures.</>,
  <>Beyond his corporate contributions, Abderrahim is a prominent figure in the Moroccan tech community and a passionate advocate for open-source software. He is the co-lead of the Facebook Developer Circle in Marrakech and a frequent speaker at major tech conferences like BlaBlaConf, where he shares insights on Kubernetes operators, FaaS (Function as a Service), and scalable web technologies. His commitment to knowledge-sharing is further evidenced by his active presence on Stack Overflow, where he is a top contributor in the JavaScript and Angular communities, and through his personal blog at soubai.me.</>,
  <>Deeply invested in community building, Abderrahim is also the host of the S7aba podcast, where he explores cloud computing and modern engineering trends. He maintains several open-source projects, including the {'"'}awesome-morocco{'"'} repository and various developer tools like <span className="text-terminal-accent">`kubestatus`</span> and <span className="text-terminal-accent">`hermes-ci`</span>. By blending a pragmatic platform mindset with a focus on developer experience, he continues to empower teams to build resilient, high-quality software while fostering a vibrant ecosystem for the next generation of engineers.</>,
]

const SKILLS: { title: string; items: string[] }[] = [
  { title: 'Cloud & Infrastructure', items: ['Kubernetes & Operators', 'AWS (EC2, Lambda, S3, RDS)', 'Docker & Containerization', 'Infrastructure as Code', 'Site Reliability Engineering'] },
  { title: 'Programming Languages', items: ['JavaScript/TypeScript', 'Go (Golang)', 'Python', 'Java & Kotlin', 'Shell Scripting'] },
  { title: 'Frameworks & Tools', items: ['React & Next.js', 'Node.js & Express', 'Spring Boot', 'Git & GitHub Actions', 'Terraform & Ansible'] },
  { title: 'DevOps & CI/CD', items: ['Jenkins & GitLab CI', 'ArgoCD & Flux', 'Prometheus & Grafana', 'ELK Stack', 'CloudWatch & Logging'] },
  { title: 'Databases', items: ['PostgreSQL & MySQL', 'MongoDB', 'Redis & Caching', 'Elasticsearch', 'DynamoDB'] },
  { title: 'Leadership & Community', items: ['Technical Leadership', 'Team Mentoring', 'Conference Speaking', 'Open Source Contribution', 'Community Building'] },
]

function Prompt({ command }: { command: string }) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 mb-4 text-sm md:text-base">
      <span className="command-prompt">soubai@terminal:~$</span>
      <span className="text-terminal-text">{command}</span>
    </div>
  )
}

export default function About() {
  const bioLines: (ReactNode | null)[] = BIO.flatMap((p, i) => (i < BIO.length - 1 ? [p, null] : [p]))
  const fileCount = SKILLS.reduce((n, s) => n + s.items.length, 0)

  return (
    <PageContainer>
      {/* <TerminalBio /> */}

      <div className="bg-terminal-bg-secondary border-2 border-terminal-border shadow-lg rounded-lg overflow-hidden font-mono">
        {/* Window chrome */}
        <div className="flex items-center justify-between px-4 md:px-6 py-3 border-b border-terminal-border bg-terminal-bg/40">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
          </div>
          <div className="text-xs terminal-text/60">soubai@terminal:~$</div>
        </div>

        <div className="p-4 md:p-8 space-y-10 md:space-y-12">
          {/* $ neofetch */}
          <Reveal className="reveal">
            <Prompt command="neofetch" />
            <div className="flex flex-col sm:flex-row gap-6 md:gap-12">
              <pre className="text-terminal-accent text-xs leading-tight shrink-0 self-center sm:self-start" aria-hidden="true">
                {ASCII_ART}
              </pre>

              <div className="min-w-0 text-sm md:text-base">
                <div className="text-terminal-accent font-bold">soubai@terminal</div>
                <div className="text-terminal-text-secondary text-xs md:text-sm">Senior Software Engineer & DevOps Specialist</div>
                <div className="text-terminal-border my-2 select-none" aria-hidden="true">-------------------------------</div>

                <dl className="space-y-1">
                  {SYSTEM_INFO.map(([key, value]) => (
                    <div key={key} className="flex flex-wrap gap-x-2">
                      <dt className="text-terminal-accent font-semibold">{key}:</dt>
                      <dd className="text-terminal-text">{value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-5">
                  <div className="text-terminal-accent font-semibold mb-2">Colors:</div>
                  <div className="space-y-0" role="img" aria-label="Terminal color palette">
                    {COLOR_ROWS.map((row, r) => (
                      <div key={r} className="flex">
                        {row.map((color, i) => (
                          <span
                            key={color}
                            className={`neofetch-swatch ${color} block w-6 h-4 md:w-8 md:h-5 ${
                              r === 0 && i === 0 ? 'rounded-tl' : ''
                            } ${r === 0 && i === row.length - 1 ? 'rounded-tr' : ''} ${
                              r === 1 && i === 0 ? 'rounded-bl' : ''
                            } ${r === 1 && i === row.length - 1 ? 'rounded-br' : ''}`}
                            style={{ '--i': r * row.length + i } as CSSProperties}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          {/* $ bat bio.md */}
          <Reveal className="reveal">
            <Prompt command="bat bio.md" />
            <div className="text-sm md:text-base border border-terminal-border rounded-md overflow-hidden">
              <div className="grid grid-cols-[2.5rem_1fr] md:grid-cols-[3.5rem_1fr] border-b border-terminal-border bg-terminal-bg/40 text-xs md:text-sm">
                <span className="border-r border-terminal-border" />
                <span className="px-3 md:px-4 py-2 text-terminal-text-secondary">
                  File: <span className="text-terminal-text font-semibold">bio.md</span>
                </span>
              </div>
              {bioLines.map((line, i) => (
                <div key={i} className="grid grid-cols-[2.5rem_1fr] md:grid-cols-[3.5rem_1fr] group">
                  <span className="border-r border-terminal-border text-right pr-2 md:pr-3 py-1 text-terminal-text-secondary opacity-60 select-none text-xs md:text-sm leading-relaxed group-hover:opacity-100 group-hover:text-terminal-accent transition-all">
                    {i + 1}
                  </span>
                  <p className="px-3 md:px-4 py-1 text-terminal-text leading-relaxed min-h-[1.75rem]">{line}</p>
                </div>
              ))}
            </div>
          </Reveal>

          {/* $ tree */}
          <Reveal className="reveal">
            <Prompt command="tree ~/skills" />
            <div className="text-sm md:text-base">
              <h2 className="text-terminal-accent font-bold mb-2">Skills & Expertise</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4">
                {SKILLS.map((skill, s) => {
                  const isLastDir = s === SKILLS.length - 1
                  return (
                    <div key={skill.title} className="leading-relaxed">
                      <div className="flex">
                        <span className="shrink-0 whitespace-pre text-terminal-border select-none" aria-hidden="true">{isLastDir ? '└── ' : '├── '}</span>
                        <h3 className="min-w-0 text-terminal-accent font-semibold">{skill.title}</h3>
                      </div>
                      <ul>
                        {skill.items.map((item, i) => (
                          <li key={item} className="flex text-terminal-text-secondary hover:text-terminal-text transition-colors">
                            <span className="shrink-0 whitespace-pre text-terminal-border select-none" aria-hidden="true">
                              {isLastDir ? '    ' : '│   '}
                              {i === skill.items.length - 1 ? '└── ' : '├── '}
                            </span>
                            <span className="min-w-0 whitespace-normal">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )
                })}
              </div>
              <div className="mt-4 text-terminal-text-secondary text-xs md:text-sm">
                {SKILLS.length} directories, {fileCount} files
              </div>
            </div>
          </Reveal>

          {/* idle prompt */}
          <div className="flex items-center gap-2 text-sm md:text-base">
            <span className="command-prompt">soubai@terminal:~$</span>
            <span className="text-terminal-accent animate-blink">_</span>
          </div>
        </div>
      </div>
    </PageContainer>
  )
}

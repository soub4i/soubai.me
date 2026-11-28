import type { Metadata } from 'next'
import { getSortedTalks } from 'utils/talks'
import PageContainer from 'components/PageContainer'
import TalkCard, { type Talk, type TalkLink } from 'components/TalkCard'

export const metadata: Metadata = {
  title: 'Talks',
  description: 'Presentations and talks by Abderrahim SOUBAI-ELIDRISI',
}

// Additional talks data
const additionalTalks = [
  {
    title: 'Demystifying K8s Operators',
    description: 'A technical deep dive into Kubernetes Operators, explaining their architecture, the reconciliation loop, and how to automate complex application lifecycles.',
    date: 'February 6, 2025',
    event: 'BlaBlaConf 5.0',
    link: 'https://www.youtube.com/watch?v=BVTqQ4piGag',
    linkText: 'Watch on YouTube',
    image: 'https://img.youtube.com/vi/BVTqQ4piGag/maxresdefault.jpg'
  },
  {
    title: 'System Design: Concurrency Control using Distributed Locks',
    description: 'A session conducted in Darija (Moroccan Arabic) covering how to handle race conditions in distributed systems using locks via Redis and other distributed stores.',
    date: 'July 23, 2025',
    event: '',
    link: 'https://www.youtube.com/watch?v=vvUAaYXp0NM',
    linkText: 'Watch on YouTube',
    image: 'https://img.youtube.com/vi/vvUAaYXp0NM/maxresdefault.jpg'
  },
  {
    title: 'Dynamic Tenant Provisioning in Cloud - Application SaaSification',
    description: 'Exploring the infrastructure required to transition applications into multi-tenant SaaS models, focusing on automated tenant isolation and provisioning.',
    date: 'November 2, 2024',
    event: '',
    link: 'https://www.youtube.com/watch?v=wcRYEZ7Klag',
    linkText: 'Watch on YouTube',
    image: 'https://img.youtube.com/vi/wcRYEZ7Klag/maxresdefault.jpg'
  },
  {
    title: 'FaaS 101: Introduction to Function as a Service on K8s',
    description: 'An entry-level overview of serverless concepts, demonstrating how to run and scale functions within a Kubernetes ecosystem.',
    date: 'February 11, 2023',
    event: 'BlaBlaConf',
    link: 'https://www.youtube.com/watch?v=OYNgFWjTJfI',
    linkText: 'Watch on YouTube',
    image: 'https://img.youtube.com/vi/OYNgFWjTJfI/maxresdefault.jpg'
  },
  {
    title: 'GitHub Actions in Action',
    description: 'A practical walkthrough of building robust CI/CD pipelines using GitHub Actions, highlighting best practices for automation, security, and developer workflow efficiency.',
    date: '2021',
    event: 'BlaBlaConf',
    link: 'https://www.youtube.com/watch?v=rQ0Xb7SlJo8',
    linkText: 'Watch on YouTube',
    image: 'https://img.youtube.com/vi/rQ0Xb7SlJo8/maxresdefault.jpg'
  },
  {
    title: 'KechTech #06: Introduction to JAMstack',
    description: 'An in-depth exploration of the JAMstack (JavaScript, APIs, and Markup) architecture. Abderrahim discusses how to transition from traditional server-side rendering to modern, fast, and secure workflows using tools like Next.js and Vercel.',
    date: 'July 6, 2020',
    event: 'KechTech',
    link: 'https://www.youtube.com/watch?v=L6r9G7gb1YI',
    linkText: 'Watch on YouTube',
    image: 'https://img.youtube.com/vi/L6r9G7gb1YI/maxresdefault.jpg'
  },
  {
    title: 'Your Way to Waypoint (HashiTalks: Africa)',
    description: 'In this session for HashiCorp\'s official conference, Abderrahim introduces HashiCorp Waypoint. He demonstrates how developers can use a single configuration file and a consistent workflow to build, deploy, and release applications across different platforms like Docker and Kubernetes.',
    date: 'August 9, 2022',
    event: 'HashiTalks: Africa',
    link: 'https://www.youtube.com/watch?v=c4R_Vz0-QlE',
    linkText: 'Watch on YouTube',
    image: 'https://img.youtube.com/vi/c4R_Vz0-QlE/maxresdefault.jpg'
  },
  {
    title: 'Gentle Introduction to Infrastructure as Code (IaC)',
    description: 'A comprehensive guide to Infrastructure as Code, focusing on Terraform. Abderrahim explains why IaC is essential for modern DevOps, how to manage cloud resources (like AWS S3 buckets) through code, and best practices for state management and automation.',
    date: 'October 20, 2024',
    event: '',
    link: 'https://www.youtube.com/watch?v=W9MyhMiJyj4',
    linkText: 'Watch on YouTube',
    image: 'https://img.youtube.com/vi/W9MyhMiJyj4/maxresdefault.jpg'
  },
  {
    title: 'Build Your Product Quickly Using Function As a Service (FaaS)',
    description: 'This meetup session focuses on the practical benefits of Serverless architecture. Abderrahim explains how startups and developers can use FaaS to scale applications instantly and reduce operational costs by only paying for actual execution time.',
    date: 'January 26, 2023',
    event: '',
    link: 'https://www.youtube.com/watch?v=A_pBtz3SIjg',
    linkText: 'Watch on YouTube',
    image: 'https://img.youtube.com/vi/A_pBtz3SIjg/maxresdefault.jpg'
  },
  {
    title: 'Workshop: Getting Started with Waypoint',
    description: 'A hands-on technical workshop where Abderrahim walks through the installation and configuration of Waypoint, showcasing its UI for real-time monitoring and log management during the application lifecycle.',
    date: '2022',
    event: '',
    link: 'https://www.youtube.com/watch?v=c4R_Vz0-QlE',
    linkText: 'Watch on YouTube',
    image: 'https://img.youtube.com/vi/c4R_Vz0-QlE/maxresdefault.jpg'
  }
];

// Normalize both talk sources into the shape TalkCard renders
function toTalks(fileTalks: any[]): Talk[] {
  const fromList: Talk[] = additionalTalks.map((talk) => ({
    title: talk.title,
    description: talk.description,
    date: talk.date,
    event: talk.event || undefined,
    image: talk.image,
    links: [{ kind: 'video', href: talk.link, label: talk.linkText }],
  }));

  const fromFiles: Talk[] = fileTalks.map((talk: any, index: number) => {
    const fm = talk.frontmatter;
    const links: TalkLink[] = [];
    if (fm.video) links.push({ kind: 'video', href: fm.video, label: /youtu\.?be/.test(fm.video) ? 'Watch on YouTube' : 'Video' });
    if (fm.slide) links.push({ kind: 'slides', href: fm.slide, label: 'Slides' });
    if (fm.demo) links.push({ kind: 'demo', href: fm.demo, label: 'Demo' });
    if (fm.conferenceLink) links.push({ kind: 'conference', href: fm.conferenceLink, label: 'Conference' });
    return {
      title: fm.title || `Talk ${index + 1}`,
      description: fm.description,
      date: fm.date,
      event: fm.conference,
      location: fm.location,
      image: fm.socialImage ? `/${fm.socialImage}` : undefined,
      links,
    };
  });

  return [...fromList, ...fromFiles];
}

export default function Talks() {
  const talks = toTalks(getSortedTalks());

  return (
    <PageContainer>
      <div className="bg-terminal-bg-secondary border-2 border-terminal-border shadow-lg p-4 md:p-6 rounded-lg">
        <div className="flex items-center gap-2 mb-6">
          <span className="command-prompt">soubai@terminal:~$</span>
          <span className="text-terminal-text">ls talks/</span>
        </div>

        <h1 className="text-xl md:text-2xl font-bold mb-6 md:mb-8 terminal-accent font-mono">
          Talks & Presentations
        </h1>

        <div className="mb-8">
          <p className="terminal-text mb-4">
            Here are some of my talks and presentations from various conferences and meetups.
          </p>
        </div>

        <ol className="talk-timeline relative space-y-8 md:space-y-10">
          {talks.map((talk, index) => (
            <TalkCard key={talk.title + index} talk={talk} index={index} />
          ))}
        </ol>

        <div className="mt-8 pt-6 border-t border-terminal-border/30">
          <p className="terminal-text/60 text-sm font-mono text-center">
            Interested in having me speak at your event? Get in touch!
          </p>
        </div>
      </div>
    </PageContainer>
  );
}

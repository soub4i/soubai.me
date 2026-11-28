'use client';

import { Fragment, useEffect, useState, useRef } from 'react';
import { getSiteMetaData } from "utils/helpers";
import { getReadTime } from "utils/read-time";
import PageContainer from "components/PageContainer";
import CommitCard, { YearTag } from "components/CommitCard";

interface Post {
  slug: string;
  frontmatter: {
    title?: string;
    description?: string;
    date: string;
    socialImage?: string;
    category?: string;
    tags?: string[];
    draft?: boolean;
  };
  excerpt?: string;
  content: string;
}

interface HomePageProps {
  posts: Post[];
}

export default function HomePage({ posts }: HomePageProps) {
  const siteMetadata = getSiteMetaData();
  const { postPerPage } = siteMetadata;
  const [page, setPage] = useState(1);
  const loader = useRef<HTMLDivElement>(null);
  const postList = posts.slice(0, page * postPerPage);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) setPage((p) => p + 1);
      },
      { root: null, rootMargin: "20px", threshold: 1.0 }
    );
    if (loader.current) observer.observe(loader.current);
    return () => observer.disconnect();
  }, []);

  // Year of a formatted date like "November 17, 2026"
  const yearOf = (date: string) => date.match(/\d{4}/)?.[0] ?? '';
  const hasMore = posts.length >= postPerPage * page;

  return (
    <PageContainer>
      <div className="mb-6 font-mono text-sm md:text-base">
        <span className="command-prompt">soubai@terminal:~$</span>{' '}
        <span className="text-terminal-text">
          git log <span className="whitespace-nowrap">--graph</span> <span className="whitespace-nowrap">--decorate</span>
        </span>
      </div>

      <ol className="git-log relative">
        {postList.map(({ frontmatter, slug, content }, index) => {
          const year = yearOf(frontmatter.date);
          const startsYear = index === 0 || yearOf(postList[index - 1].frontmatter.date) !== year;
          return (
            <Fragment key={slug}>
              {startsYear && year && <YearTag year={year} />}
              <CommitCard
                isHead={index === 0}
                post={{
                  slug,
                  title: frontmatter.title || 'Untitled Post',
                  description: frontmatter.description || 'No description available',
                  date: frontmatter.date,
                  readTime: getReadTime(content),
                  category: frontmatter.category,
                  tags: frontmatter.tags,
                  image: frontmatter.socialImage,
                }}
              />
            </Fragment>
          );
        })}
      </ol>

      {hasMore ? (
        <div className="loading git-log-tail pl-9 md:pl-14 py-6 font-mono text-xs text-terminal-text-secondary" ref={loader}>
          <span className="animate-pulse">git log --skip={postList.length} ...</span>
        </div>
      ) : (
        <div className="git-log-end pl-9 md:pl-14 py-4 font-mono text-xs text-terminal-text-secondary">
          (end of history, {posts.length} commits)
        </div>
      )}
    </PageContainer>
  );
}

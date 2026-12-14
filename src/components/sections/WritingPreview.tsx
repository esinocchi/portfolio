import Link from 'next/link';
import { getArticles } from '@/lib/writing';

export function WritingPreview() {
  const articles = getArticles();
  return (
    <section id="writing">
      <div className="flex items-baseline justify-between">
        <h2>Notes</h2>
        <Link href="/writing" className="textlink">
          All writing ↗
        </Link>
      </div>
      {articles.slice(0, 3).map((article) => (
        <Link key={article.slug} href={`/writing/${article.slug}`} className="entry">
          <h3 className="book">{article.title} ↗</h3>
          <small>
            <time dateTime={article.date}>{article.dateLabel}</time> · {article.readMinutes} min read
          </small>
          <p>
            {article.slug === 'jev-tool-router'
              ? 'The router got faster. The agent took longer. I ran two experiments to find out where the time went.'
              : article.description}
          </p>
        </Link>
      ))}
      <aside className="questions">
        <small>Open questions</small>
        <p>When I hand a task to an AI agent, how much of it am I still keeping in my head?</p>
        <p>Which part of this system would I miss if I took it out?</p>
      </aside>
    </section>
  );
}

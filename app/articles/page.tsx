import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteHeader } from '@/components/magazine/site-header'
import { SiteFooter } from '@/components/magazine/site-footer'
import { getPublishedGuestArticles } from '@/lib/guest-articles'
import { getPublishedPageCopy } from '@/lib/public-content'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Articles | The Visionary Voice',
  description: 'Perspectives and ideas from contributors to The Visionary Voice.',
}

export default async function GuestArticlesPage() {
  const articles = await getPublishedGuestArticles()
  const copy = await getPublishedPageCopy('articles')
  const [lead, ...rest] = articles

  return <div className="site-shell">
    <SiteHeader active="articles" />
    <main>
      <section className="container blog-intro">
        <div className="home-hero-top"><span className="eyebrow">The Visionary Voice</span><span className="muted" style={{ fontSize: 11, letterSpacing: 1.2 }}>CONTRIBUTOR PERSPECTIVES</span></div>
        <div className="archive-headline"><h1 className="editorial articles-page-title">{copy.heroTitle}</h1><p>{copy.heroDescription}</p></div>
      </section>
      {lead ? <>
        <section className="container guest-article-lead">
          <div className="guest-article-lead-copy">
            <span className="eyebrow">Latest contribution{lead.category ? ` / ${lead.category}` : ''}</span>
            <h2 className="editorial"><Link href={`/articles/${lead.slug}`}>{lead.title}</Link></h2>
            <p>{lead.excerpt}</p>
            <p className="blog-meta"><time dateTime={lead.isoDate}>{lead.date}</time>{lead.author && <> · By {lead.author}</>}</p>
            <Link className="text-link" href={`/articles/${lead.slug}`}>Read the article <span aria-hidden="true">↗</span></Link>
          </div>
        </section>
        {rest.length > 0 && <section className="container blog-list">
          <div className="rule" /><h2 className="editorial section-title" style={{ marginTop: 28 }}>More articles</h2>
          <div className="blog-grid guest-article-grid">{rest.map((article) => <article className="guest-article-card" key={article.id}>
            <p className="blog-meta">{article.category && <>{article.category} · </>}<time dateTime={article.isoDate}>{article.date}</time></p>
            <h3 className="editorial"><Link href={`/articles/${article.slug}`}>{article.title}</Link></h3>
            <p>{article.excerpt}</p>
            {article.author && <p className="blog-author">By {article.author}</p>}
            <Link className="text-link" href={`/articles/${article.slug}`}>Read the article <span aria-hidden="true">↗</span></Link>
          </article>)}</div>
        </section>}
      </> : <section className="container blog-list"><div className="empty-state"><span className="eyebrow">Contributor perspectives</span><h2 className="editorial">Articles are coming soon.</h2><p>New contributor perspectives will appear here once they are published.</p></div></section>}
    </main>
    <SiteFooter />
  </div>
}

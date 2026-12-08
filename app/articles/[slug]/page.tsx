import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { BlogContent } from '@/components/blog/blog-content'
import { getPublishedGuestArticleBySlug } from '@/lib/guest-articles'

export const dynamic = 'force-dynamic'

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await props.params
  const article = await getPublishedGuestArticleBySlug(slug)
  if (!article) return { title: 'Article not found | The Visionary Voice' }
  return {
    title: `${article.title} | Articles | The Visionary Voice`,
    description: article.excerpt,
    openGraph: { type: 'article', title: article.title, description: article.excerpt, publishedTime: article.isoDate },
  }
}

export default async function ArticlePage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params
  const article = await getPublishedGuestArticleBySlug(slug)
  if (!article) notFound()

  return <div className="article-shell">
    <header className="article-header"><Link className="article-back" href="/articles"><ArrowLeft aria-hidden="true" /> <span>All articles</span></Link><Link className="article-wordmark" href="/">The Visionary Voice</Link><span className="eyebrow">Article</span></header>
    <main className="article-layout guest-article-layout">
      <article className="blog-post">
        <div className="article-kicker">{article.category || 'Contributor article'} <span>·</span> <time dateTime={article.isoDate}>{article.date}</time> <span>·</span> {article.minutes} min read</div>
        <h1 className="editorial">{article.title}</h1>
        {article.excerpt && <p className="article-deck">{article.excerpt}</p>}
        {article.author && <p className="blog-author">By {article.author}</p>}
        <div className="article-body blog-body"><BlogContent content={article.content} /></div>
        <p className="blog-post-end"><Link className="text-link" href="/articles"><ArrowLeft aria-hidden="true" /> Back to articles</Link></p>
      </article>
    </main>
  </div>
}

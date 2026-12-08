import { and, desc, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { guestArticles } from '@/lib/db/schema'
import { plainText, readingMinutes } from '@/components/blog/blog-content'

export type PublicGuestArticle = {
  id: string
  slug: string
  title: string
  excerpt: string
  content: string
  author: string
  category: string
  date: string
  isoDate: string
  minutes: number
}

function toPublic(row: typeof guestArticles.$inferSelect): PublicGuestArticle {
  const publishedAt = row.publishedAt ?? row.createdAt
  const excerpt = row.excerpt.trim() || plainText(row.content).slice(0, 200)
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt,
    content: row.content,
    author: row.author,
    category: row.category,
    date: publishedAt.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
    isoDate: publishedAt.toISOString(),
    minutes: readingMinutes(row.content),
  }
}

export async function getPublishedGuestArticles(): Promise<PublicGuestArticle[]> {
  try {
    const rows = await db.select().from(guestArticles)
      .where(eq(guestArticles.published, true))
      .orderBy(desc(guestArticles.publishedAt), desc(guestArticles.createdAt))
    return rows.map(toPublic)
  } catch (error) {
    console.error('[guest articles] Unable to load published guest articles', error)
    return []
  }
}

export async function getPublishedGuestArticleBySlug(slug: string): Promise<PublicGuestArticle | null> {
  if (!/^[a-z0-9-]{1,100}$/.test(slug)) return null
  const [row] = await db.select().from(guestArticles)
    .where(and(eq(guestArticles.slug, slug), eq(guestArticles.published, true)))
    .limit(1)
  return row ? toPublic(row) : null
}

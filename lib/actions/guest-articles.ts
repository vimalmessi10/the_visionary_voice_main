'use server'

import { and, eq, ne } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { requireAdminAction } from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { guestArticles } from '@/lib/db/schema'

const idPattern = /^[a-zA-Z0-9-]{20,50}$/
const maxContentChars = 200_000

export type GuestArticleInput = {
  id: string
  title: string
  excerpt: string
  content: string
  author: string
  category: string
  published: boolean
}

export async function getGuestArticleForAdmin(id: string) {
  const admin = await requireAdminAction()
  if (!idPattern.test(id)) throw new Error('Invalid article.')
  const [article] = await db.select({
    id: guestArticles.id,
    title: guestArticles.title,
    excerpt: guestArticles.excerpt,
    content: guestArticles.content,
    author: guestArticles.author,
    category: guestArticles.category,
    published: guestArticles.published,
  }).from(guestArticles)
    .where(and(eq(guestArticles.id, id), eq(guestArticles.userId, admin.id))).limit(1)
  if (!article) throw new Error('Article not found.')
  return article
}

function clean(value: unknown, max: number, label: string) {
  if (typeof value !== 'string') throw new Error(`Invalid ${label}.`)
  const result = value.trim()
  if (result.length > max) throw new Error(`The ${label} must be ${max.toLocaleString('en-US')} characters or fewer.`)
  return result
}

function slugify(title: string) {
  return title.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/, '') || 'guest-article'
}

async function uniqueSlug(userId: string, id: string, title: string) {
  const base = slugify(title)
  for (let n = 1; n < 100; n += 1) {
    const candidate = n === 1 ? base : `${base}-${n}`
    const [taken] = await db.select({ id: guestArticles.id }).from(guestArticles)
      .where(and(eq(guestArticles.userId, userId), eq(guestArticles.slug, candidate), ne(guestArticles.id, id))).limit(1)
    if (!taken) return candidate
  }
  return `${base}-${id.slice(0, 8)}`
}

function revalidateGuestArticle(slug?: string, previousSlug?: string) {
  revalidatePath('/admin')
  revalidatePath('/articles')
  if (slug) revalidatePath(`/articles/${slug}`)
  if (previousSlug && previousSlug !== slug) revalidatePath(`/articles/${previousSlug}`)
}

export async function saveGuestArticle(input: GuestArticleInput) {
  const admin = await requireAdminAction()
  if (!idPattern.test(input.id)) throw new Error('Invalid article.')
  const title = clean(input.title, 160, 'title')
  if (!title) throw new Error('Give the article a title.')
  const excerpt = clean(input.excerpt, 400, 'summary')
  const content = clean(input.content, maxContentChars, 'article')
  const author = clean(input.author, 120, 'author name')
  const category = clean(input.category, 60, 'category')
  if (input.published && !content) throw new Error('Write the article before publishing it.')

  const [existing] = await db.select().from(guestArticles)
    .where(and(eq(guestArticles.id, input.id), eq(guestArticles.userId, admin.id))).limit(1)
  const slug = existing?.publishedAt ? existing.slug : await uniqueSlug(admin.id, input.id, title)
  const now = new Date()
  const values = {
    title, excerpt, content, author, category, slug,
    published: input.published,
    publishedAt: existing?.publishedAt ?? (input.published ? now : null),
    updatedAt: now,
  }

  if (existing) {
    await db.update(guestArticles).set(values)
      .where(and(eq(guestArticles.id, input.id), eq(guestArticles.userId, admin.id)))
  } else {
    await db.insert(guestArticles).values({ id: input.id, userId: admin.id, ...values })
  }
  revalidateGuestArticle(slug, existing?.slug)
  return { id: input.id, slug }
}

export async function setGuestArticlePublished(id: string, published: boolean) {
  const admin = await requireAdminAction()
  if (!idPattern.test(id)) throw new Error('Invalid article.')
  const [article] = await db.select().from(guestArticles)
    .where(and(eq(guestArticles.id, id), eq(guestArticles.userId, admin.id))).limit(1)
  if (!article) throw new Error('Article not found.')
  if (published && !article.content.trim()) throw new Error('Write the article before publishing it.')
  await db.update(guestArticles)
    .set({ published, publishedAt: article.publishedAt ?? (published ? new Date() : null), updatedAt: new Date() })
    .where(and(eq(guestArticles.id, id), eq(guestArticles.userId, admin.id)))
  revalidateGuestArticle(article.slug)
}

export async function deleteGuestArticle(id: string) {
  const admin = await requireAdminAction()
  if (!idPattern.test(id)) throw new Error('Invalid article.')
  const [article] = await db.delete(guestArticles)
    .where(and(eq(guestArticles.id, id), eq(guestArticles.userId, admin.id))).returning({ slug: guestArticles.slug })
  if (article) revalidateGuestArticle(undefined, article.slug)
}

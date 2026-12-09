import { desc, eq, and } from 'drizzle-orm'
import { db } from '@/lib/db'
import { cmsPages, magazineIssues } from '@/lib/db/schema'
import type { Issue } from '@/components/magazine/issue-cover'

export type PageCopy = Record<string, string>

export const defaultPageCopy: Record<string, PageCopy> = {
  home: {
    heroTitle: 'The people behind what comes next.',
    heroDescription: 'Fresh perspectives on business, through the leaders and organizations shaping it. Explore the world of The Visionary Voice, one edition at a time.',
    leadTitle: 'The latest perspectives from our magazine',
    leadDescription: 'Explore the latest issue from The Visionary Voice.',
  },
  magazine: {
    heroTitle: 'Ideas worth turning to.',
    heroDescription: 'Explore our digital and web magazines. Leadership viewpoints, expert commentary and the people moving industries forward.',
    featuredTitle: 'Our latest published issue',
    featuredDescription: 'Explore the latest issue from The Visionary Voice.',
  },
  about: {
    heroTitle: 'A wider lens on business.',
    heroStatement: 'Every organization has a story. Every leader, a perspective.',
    intro: 'The Visionary Voice is a global business magazine publisher bringing those perspectives to light. Our digital and web magazines explore the people, decisions and ideas shaping the business world.',
    missionTitle: 'To put meaningful business stories in focus.',
    missionDescription: 'We spotlight leaders and innovative organizations to explore not only what they do, but how they think. Our aim is to make room for ideas that inform, challenge assumptions and offer a fresh point of view.',
  },
  blog: {
    heroTitle: 'Between the editions.',
    heroDescription: 'Shorter reads from our editors: the ideas, people and conversations behind the magazine.',
  },
  articles: {
    heroTitle: 'Articles',
    heroDescription: 'Ideas and expertise from contributors across the industries shaping what comes next.',
  },
}

export async function getPublishedPageCopy(slug: string): Promise<PageCopy> {
  try {
    const [page] = await db.select({ content: cmsPages.content })
      .from(cmsPages)
      .where(and(eq(cmsPages.slug, slug), eq(cmsPages.published, true)))
      .orderBy(desc(cmsPages.updatedAt))
      .limit(1)
    if (page?.content && Object.keys(page.content).length > 0) return { ...(defaultPageCopy[slug] ?? {}), ...page.content }
  } catch (error) {
    console.error('[cms] Unable to load published page copy', error)
  }
  return defaultPageCopy[slug] ?? {}
}

export async function getPublishedIssueById(id: string): Promise<Issue | null> {
  const allIssues = await getPublishedIssues()
  return allIssues.find((issue) => issue.id === id) ?? null
}

export async function getPublishedIssues(): Promise<Issue[]> {
  try {
    const rows = await db.select().from(magazineIssues)
      .where(eq(magazineIssues.published, true))
      .orderBy(desc(magazineIssues.featured), desc(magazineIssues.issueDate), desc(magazineIssues.createdAt))
    const uploadedIssues = rows.map((issue) => ({
        id: issue.id,
        title: issue.title,
        description: issue.description,
        articleText: issue.articleText,
        summary: issue.summaryStatus === 'ready' ? issue.summary : '',
        pages: issue.pageImages.map((image, index) => ({
          // `v` is the stored file name: it changes when pages are re-rendered, so the URL can be cached forever.
          url: `/api/magazine-assets?id=${encodeURIComponent(issue.id)}&asset=page&n=${index + 1}&v=${encodeURIComponent(image.path.split('/').pop() ?? '')}`,
          width: image.width,
          height: image.height,
        })),
        date: issue.issueDate ? new Date(`${issue.issueDate}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }) : issue.createdAt.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
        region: issue.region,
        industry: issue.industry,
        // `v` is the stored file name, so a replaced cover gets a new URL instead of a cached old image.
        image: issue.coverUrl ? `/api/magazine-assets?id=${encodeURIComponent(issue.id)}&asset=cover&v=${encodeURIComponent(issue.coverUrl.split('/').pop() ?? '')}` : '/cover-woman-blue.png',
        coverLabel: issue.industry || 'Leadership edition',
        coverName: issue.title.split(/\s+/).slice(0, 4).join(' '),
        fileUrl: issue.fileUrl ? `/api/magazine-assets?id=${encodeURIComponent(issue.id)}&asset=issue` : undefined,
        featured: issue.featured,
      }))
    return uploadedIssues
  } catch (error) {
    // Public pages stay available when the database cannot be reached.
    console.warn('[cms] Unable to load published magazine issues; using fallback content.', error instanceof Error ? error.message : error)
  }
  return []
}

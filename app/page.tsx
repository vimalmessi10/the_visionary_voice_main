import type { Metadata } from 'next'
import { HomePage } from '@/components/magazine/home-page'
import { getPublishedIssues, getPublishedPageCopy } from '@/lib/public-content'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'The Visionary Voice | Ideas. Leadership. Impact.',
  description: 'Fresh perspectives on business, through the leaders and organizations shaping it.',
}

export default async function Page() {
  const [copy, issues] = await Promise.all([
    getPublishedPageCopy('home'),
    getPublishedIssues(),
  ])

  return <HomePage copy={copy} issues={issues} />
}

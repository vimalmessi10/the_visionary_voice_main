import Image from 'next/image'

export type ReaderPageImage = { url: string; width: number; height: number }

export type Issue = {
  id: string
  fileUrl?: string
  featured?: boolean
  description?: string
  articleText?: string
  /** Generated from the article text when the issue is saved. */
  summary?: string
  /** Pre-rendered page images for the magazine reader; when present the reader never loads the PDF. */
  pages?: ReaderPageImage[]
  title: string
  date: string
  region: string
  industry: string
  image: string
  coverLabel: string
  coverName: string
}

export function issueReaderHref(issue: Pick<Issue, 'id'>) {
  return `/read/${encodeURIComponent(issue.id)}`
}

export function IssueCover({ issue, className = '', priority = false }: { issue: Issue; className?: string; priority?: boolean }) {
  return (
    <div className={`cover-art cover-art-authentic ${className}`} role="img" aria-label={`Magazine cover: ${issue.title}`}>
      <Image src={issue.image} alt="" fill priority={priority} sizes="(max-width: 640px) 45vw, 300px" />

    </div>
  )
}

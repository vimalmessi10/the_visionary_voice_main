'use client'

import { type KeyboardEvent, type ReactNode, type RefObject } from 'react'
import { Bold, Heading2, Heading3, Italic, Link2, List, ListOrdered, Minus, Quote } from 'lucide-react'

/**
 * The light-Markdown formatting toolbar shared by the admin's writing fields (blog posts and
 * magazine summaries). Both are rendered by `BlogContent`'s parser, so what the toolbar writes is
 * what readers see.
 */
export type FormatKind = 'h2' | 'h3' | 'bold' | 'italic' | 'quote' | 'ul' | 'ol' | 'link' | 'hr'

const TOOLS: Record<FormatKind, { label: string; icon: ReactNode }> = {
  h2: { label: 'Section heading', icon: <Heading2 /> },
  h3: { label: 'Smaller heading', icon: <Heading3 /> },
  bold: { label: 'Bold (Ctrl+B)', icon: <Bold /> },
  italic: { label: 'Italic (Ctrl+I)', icon: <Italic /> },
  link: { label: 'Link (Ctrl+K)', icon: <Link2 /> },
  quote: { label: 'Quote', icon: <Quote /> },
  ul: { label: 'Bulleted list', icon: <List /> },
  ol: { label: 'Numbered list', icon: <ListOrdered /> },
  hr: { label: 'Divider', icon: <Minus /> },
}

export const ALL_FORMATS: FormatKind[] = ['h2', 'h3', 'bold', 'italic', 'link', 'quote', 'ul', 'ol', 'hr']

/** Wrap the selection in Markdown (bold, italic, link) or prefix the selected lines (headings, lists, quotes). */
export function applyFormat(value: string, start: number, end: number, kind: FormatKind) {
  const selected = value.slice(start, end)
  let before = value.slice(0, start)
  let after = value.slice(end)
  let insert = selected
  let cursorStart = start
  let cursorEnd = end

  if (kind === 'bold' || kind === 'italic') {
    const mark = kind === 'bold' ? '**' : '*'
    const text = selected || (kind === 'bold' ? 'bold text' : 'italic text')
    insert = `${mark}${text}${mark}`
    cursorStart = start + mark.length
    cursorEnd = cursorStart + text.length
  } else if (kind === 'link') {
    const text = selected || 'link text'
    insert = `[${text}](https://)`
    cursorStart = start + text.length + 3
    cursorEnd = cursorStart + 8
  } else if (kind === 'hr') {
    insert = `${before && !before.endsWith('\n\n') ? (before.endsWith('\n') ? '\n' : '\n\n') : ''}---\n\n`
    cursorStart = cursorEnd = start + insert.length
  } else {
    // Line formats apply to every selected line, starting from the beginning of the first one.
    const lineStart = value.lastIndexOf('\n', start - 1) + 1
    before = value.slice(0, lineStart)
    const block = value.slice(lineStart, end) || ''
    const lines = block.split('\n')
    const prefix = (index: number) => kind === 'h2' ? '## ' : kind === 'h3' ? '### ' : kind === 'quote' ? '> ' : kind === 'ul' ? '- ' : `${index + 1}. `
    insert = lines.map((line, index) => `${prefix(index)}${line.replace(/^(#{1,3}\s+|>\s?|[-*•]\s+|\d+[.)]\s+)/, '')}`).join('\n')
    if (!block) insert = prefix(0) + (kind === 'h2' || kind === 'h3' ? 'Heading' : '')
    cursorStart = lineStart + prefix(0).length
    cursorEnd = lineStart + insert.length
    after = value.slice(end)
  }

  return { value: before + insert + after, selectionStart: cursorStart, selectionEnd: cursorEnd }
}

/** Applies a format to the textarea's selection, reports the new text, and keeps the new selection. */
export function formatTextarea(area: HTMLTextAreaElement | null, kind: FormatKind, onChange: (value: string) => void) {
  if (!area) return
  const result = applyFormat(area.value, area.selectionStart, area.selectionEnd, kind)
  onChange(result.value)
  requestAnimationFrame(() => {
    area.focus()
    area.setSelectionRange(result.selectionStart, result.selectionEnd)
  })
}

/** Ctrl/Cmd+B, I and K: bold, italic and link. Use as the textarea's onKeyDown. */
export function formatShortcut(event: KeyboardEvent<HTMLTextAreaElement>, onChange: (value: string) => void, formats: FormatKind[] = ALL_FORMATS) {
  if (!(event.ctrlKey || event.metaKey)) return
  const kind = ({ b: 'bold', i: 'italic', k: 'link' } as const)[event.key.toLowerCase() as 'b' | 'i' | 'k']
  if (!kind || !formats.includes(kind)) return
  event.preventDefault()
  formatTextarea(event.currentTarget, kind, onChange)
}

export function FormatToolbar({ target, onChange, formats = ALL_FORMATS, disabled }: {
  target: RefObject<HTMLTextAreaElement | null>
  onChange: (value: string) => void
  formats?: FormatKind[]
  disabled?: boolean
}) {
  return <div className="blog-toolbar" role="toolbar" aria-label="Formatting">
    {formats.map((kind) => <button key={kind} type="button" title={TOOLS[kind].label} aria-label={TOOLS[kind].label} disabled={disabled} onClick={() => formatTextarea(target.current, kind, onChange)}>{TOOLS[kind].icon}</button>)}
  </div>
}

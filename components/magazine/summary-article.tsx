import { inline, parseBlocks } from '@/components/blog/blog-content'

/**
 * Renders a stored summary as article copy. Summaries use the same light Markdown as blog posts:
 * "## " section headings and paragraphs, plus **bold**, *italic*, [links](https://…), "> " quotes,
 * "- " / "1. " lists and "---" dividers added in the editor. The first paragraph is the lede.
 */
export function SummaryArticle({ summary, headingLevel = 2 }: { summary: string; headingLevel?: 2 | 3 | 5 }) {
  const Heading = `h${headingLevel}` as const
  let paragraphIndex = 0
  return <>{parseBlocks(summary).map((block, index) => {
    switch (block.type) {
      // Any heading level is a section heading: summaries have one level of sections.
      case 'h2':
      case 'h3': return <Heading key={index} className="summary-heading editorial">{inline(block.text)}</Heading>
      case 'quote': return <blockquote key={index} className="summary-quote"><p>{inline(block.text)}</p></blockquote>
      case 'ul': return <ul key={index} className="summary-list">{block.items.map((item, itemIndex) => <li key={itemIndex}>{inline(item)}</li>)}</ul>
      case 'ol': return <ol key={index} className="summary-list" start={block.start}>{block.items.map((item, itemIndex) => <li key={itemIndex}>{inline(item)}</li>)}</ol>
      case 'hr': return <hr key={index} className="summary-rule" />
      default: return <p key={index} className={paragraphIndex++ === 0 ? 'summary-lede' : undefined}>{inline(block.text)}</p>
    }
  })}</>
}

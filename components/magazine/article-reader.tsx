"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, BookOpen, Download, ExternalLink } from "lucide-react";
import { tidyExtractedText } from "@/lib/text-tidy";
import { type Block, inline, parseBlocks } from "@/components/blog/blog-content";
import { SummaryPreview } from "./summary-preview";
import type { Issue } from "./issue-cover";
import { RailSection, type RailItem } from "./explore-rail";
import { SubscribeButton } from "@/components/subscribe-button";

/**
 * Article text is light Markdown, the same as blog posts: "#"/"##" headings, **bold**, *italic*,
 * [links](https://…), "> " quotes, "- " / "1. " lists and "---" dividers, which editors add with
 * the admin toolbar. Text extracted from a PDF is mostly plain paragraphs.
 *
 * PDF text boxes can split one sentence across two blocks ("…expects evidence of" /
 * "practical engineering capability."). A paragraph that stops mid-sentence is rejoined with
 * the next one when that one continues in lowercase.
 */
function articleBlocks(text: string) {
  const merged: Block[] = [];
  const stopsMidSentence = (before: string, after: string) =>
    /[,–—-]$/.test(before) ||
    (!/[.!?:;"”’)]$/.test(before) && /^[\p{Ll}]/u.test(after));
  for (const block of parseBlocks(text, { lazyListLines: true })) {
    const previous = merged[merged.length - 1];
    if (block.type === "p" && previous?.type === "p" && stopsMidSentence(previous.text, block.text)) {
      previous.text = `${previous.text} ${block.text}`;
    } else if (
      block.type === "p" &&
      (previous?.type === "ol" || previous?.type === "ul") &&
      stopsMidSentence(previous.items[previous.items.length - 1], block.text)
    ) {
      // A list item whose sentence carries on past a blank line, as wrapped PDF lines often do.
      previous.items[previous.items.length - 1] += ` ${block.text}`;
    } else merged.push(block);
  }
  return merged;
}

/** PDF text uses underscores in maths and file names, so only *asterisks* make italics. */
const plain = { underscores: false };

function EditorialCopy({ text }: { text: string }) {
  return (
    <>
      {articleBlocks(text).map((block, index) => {
        switch (block.type) {
          case "h2":
            return <h2 key={index}>{inline(block.text, plain)}</h2>;
          case "h3":
            return <h3 key={index}>{inline(block.text, plain)}</h3>;
          case "quote":
            return (
              <blockquote key={index} className="summary-quote">
                <p>{inline(block.text, plain)}</p>
              </blockquote>
            );
          case "ul":
          case "ol": {
            const List = block.type;
            return (
              <List key={index} className="summary-list" start={block.type === "ol" ? block.start : undefined}>
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex}>{inline(item, plain)}</li>
                ))}
              </List>
            );
          }
          case "hr":
            return <hr key={index} className="summary-rule" />;
          default:
            return <p key={index}>{inline(block.text, plain)}</p>;
        }
      })}
    </>
  );
}

/**
 * Shows the article text stored when the issue was uploaded, so the page opens
 * instantly. It never downloads the PDF: issues without stored text point
 * readers to the magazine view instead.
 */
export function ArticleReader({
  issue,
  blogPosts = [],
}: {
  issue: Issue;
  /** The latest blog posts, shown in the right-hand panel under "From the blog". */
  blogPosts?: RailItem[];
}) {
  const bookHref = `/read/${encodeURIComponent(issue.id)}/book`;
  const ads = [
    {
      label: "Explore the edition",
      title: issue.coverName,
      detail:
        issue.description || `Discover more perspectives in ${issue.industry}.`,
      image: issue.image,
      href: "/magazine",
    },
  ];

  return (
    <div className="article-shell">
      <header className="article-header">
        <Link className="article-back" href="/magazine">
          <ArrowLeft aria-hidden="true" /> <span>All editions</span>
        </Link>
        <Link className="article-wordmark" href="/">
          The Visionary Voice
        </Link>
        <div className="header-actions">
          {/* {issue.fileUrl && (
            <a
              className="header-download"
              href={`${issue.fileUrl}&download=1`}
              aria-label="Download the issue PDF"
            >
              <Download aria-hidden="true" />
              <span>Download</span>
            </a>
          )} */}
          <SubscribeButton className="article-subscribe" />
        </div>
      </header>
      <main className="article-layout">
        <article className="issue-article">
          <div className="article-kicker">
            {issue.industry} <span>·</span> {issue.region} <span>·</span>{" "}
            {issue.date}
          </div>
          <h1 className="editorial">{issue.title}</h1>
          <p className="article-deck">
            {issue.description ||
              `A ${issue.industry.toLowerCase()} perspective from ${issue.region}.`}
          </p>
          <figure className="article-lead-image">
            <Image
              src={issue.image}
              alt={`Cover image for ${issue.title}`}
              fill
              priority
              sizes="(max-width: 720px) 100vw, 760px"
            />
            <figcaption>
              From the {issue.date} {issue.industry} edition
            </figcaption>
          </figure>
          <div className="article-byline">
            <span>THE VISIONARY VOICE</span>
            <span>{issue.date}</span>
            {issue.fileUrl && (
              <Link href={bookHref}>
                <BookOpen aria-hidden="true" /> Read as a magazine
              </Link>
            )}
          </div>
          {/* The description is already the deck under the title, so it is not repeated here. */}
          {issue.summary ? (
            <section
              className="article-body summary-article"
              aria-label="The issue in brief"
            >
              <span className="eyebrow">The issue in brief</span>
              <SummaryPreview summary={issue.summary} lines={7} />
              {/* {issue.fileUrl && <p className="summary-cta"><Link className="text-link" href={bookHref}><BookOpen aria-hidden="true" /> Read the full issue as a magazine</Link></p>} */}
            </section>
          ) : (
            <section
              className="article-body"
              aria-label="Issue article content"
            >
              {issue.articleText?.trim() ? (
                <EditorialCopy text={tidyExtractedText(issue.articleText)} />
              ) : (
                <p className="article-message">
                  The article text for this issue is not available yet.
                  {issue.fileUrl && (
                    <>
                      {" "}
                      <Link className="text-link" href={bookHref}>
                        Read the full issue as a magazine
                      </Link>
                      .
                    </>
                  )}
                </p>
              )}
            </section>
          )}
        </article>
        <aside
          className={blogPosts.length ? "article-ad-rail has-sections" : "article-ad-rail"}
          aria-label="Sponsored stories and recommendations"
        >
          <div className="article-ad-heading">
            <span>Discover</span>
            <h2 className="editorial">More to explore</h2>
          </div>
          {ads.map((ad) => (
            <Link className="article-ad-card" href={ad.href} key={ad.title}>
              <div className="article-ad-image">
                <Image
                  src={ad.image}
                  alt=""
                  fill
                  sizes="(max-width: 720px) 50vw, 300px"
                />
              </div>
              <div className="article-ad-copy">
                <span>{ad.label}</span>
                <h3 className="editorial">{ad.title}</h3>
                <p>{ad.detail}</p>
                <b>
                  Explore <ExternalLink aria-hidden="true" />
                </b>
              </div>
            </Link>
          ))}
          <Link className="article-archive-link" href="/magazine">
            Browse all magazine editions <span>→</span>
          </Link>
          <RailSection
            eyebrow="The blog"
            title="From the blog"
            items={blogPosts}
            moreHref="/blog"
            moreLabel="Read all blog posts"
          />
        </aside>
      </main>
    </div>
  );
}

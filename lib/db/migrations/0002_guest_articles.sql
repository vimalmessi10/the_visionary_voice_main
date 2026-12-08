-- Store guest contributions independently from editorial blog posts.
CREATE TABLE IF NOT EXISTS "guest_articles" (
  "id" text PRIMARY KEY,
  "userId" text NOT NULL,
  "title" text NOT NULL,
  "slug" text NOT NULL,
  "excerpt" text NOT NULL DEFAULT '',
  "content" text NOT NULL DEFAULT '',
  "author" text NOT NULL DEFAULT '',
  "category" text NOT NULL DEFAULT '',
  "published" boolean NOT NULL DEFAULT false,
  "publishedAt" timestamptz,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  UNIQUE ("userId", "slug")
);
CREATE INDEX IF NOT EXISTS "guest_articles_published_idx"
  ON "guest_articles" ("published", "publishedAt" DESC);

"use client";
import Link from "next/link";
import { type FormEvent, useState } from "react";

export function SiteFooter() {
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [pending, setPending] = useState(false);

  async function handleSubscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setPending(true);
    setStatus("idle");
    try {
      const response = await fetch("/api/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: values.get("email"),
          emailConsent: values.get("consent") === "on",
          sourcePage: window.location.pathname,
          referrer: document.referrer,
          website: values.get("website"),
        }),
      });
      if (!response.ok) throw new Error("Subscription failed");
      form.reset();
      setStatus("success");
    } catch {
      setStatus("error");
    } finally {
      setPending(false);
    }
  }

  return (
    <footer className="newsletter" id="newsletter">
      <div className="container newsletter-inner">
        <div className="newsletter-top">
          <div>
            <span className="eyebrow" style={{ color: "var(--inverse-copy)" }}>
              The next perspective
            </span>
            <h2 className="editorial">Good stories. In good company.</h2>
            <p className="newsletter-copy">
              New editions, thoughtful interviews and ideas worth your time. In
              your inbox.
            </p>
          </div>
          <form className="newsletter-form" onSubmit={handleSubscribe}>
             
            <input
              className="newsletter-input"
              id="newsletter-email"
              name="email"
              type="email"
              placeholder="you@example.com"
              required
              maxLength={254}
            />
            <label className="newsletter-consent">
              <input type="checkbox" name="consent" required /> I agree to
              receive magazine updates by email.
            </label>
            <input
              className="newsletter-honeypot"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
            />
            <button
              className="newsletter-submit"
              type="submit"
              disabled={pending}
            >
              {pending ? "Subscribing…" : "Subscribe"}{" "}
              <span aria-hidden="true">→</span>
            </button>
            {status === "success" ? (
              <p className="newsletter-legal" role="status">
                You’re subscribed. You can unsubscribe anytime.
              </p>
            ) : status === "error" ? (
              <p className="newsletter-error" role="alert">
                We couldn’t save your subscription. Please try again.
              </p>
            ) : (
              <p className="newsletter-legal">
      
                    </p>
            )}
          </form>
        </div>
        <div className="footer-bottom">
          {/* Footer Wordmark + Navigation + Social Links */}
          <div className="grid w-full grid-cols-1 items-center gap-5 md:grid-cols-[1fr_auto_1fr]">
            {/* Wordmark Logo */}
            <Link
              href="/"
              aria-label="The Visionary Voice home"
              className="wordmark shrink-0 justify-self-start hover:opacity-90"
            >
              <span
                className="wordmark-title"
                style={{ color: "var(--paper)" }}
              >
                <span className="wordmark-the">The</span> Visionary Voice
              </span>
              <span
                className="wordmark-tagline"
                style={{ color: "var(--inverse-copy)" }}
              >
                THE WORLD OF BUSINESS, IN PERSPECTIVE
              </span>
            </Link>

            {/* Navigation Links (Center) */}
            <nav className="flex flex-wrap items-center gap-4 whitespace-nowrap justify-self-start sm:gap-5 md:justify-self-center md:gap-7">
              <Link
                href="/"
                className="text-[11px] sm:text-sm"
              >
                Home
              </Link>

              <Link
                href="/magazine"
                className="text-[11px] sm:text-sm"
              >
                Magazine
              </Link>

              <Link
                href="/blog"
                className="text-[11px] sm:text-sm"
              >
                Blog
              </Link>

              <Link
                href="/about"
                className="text-[11px] sm:text-sm"
              >
                About Us
              </Link>

              <Link
                href="/admin"
                className="text-[11px] sm:text-sm"
              >
                Admin
              </Link>
            </nav>

            {/* Social Links (Right) */}
            <div
              className="flex items-center gap-3.5 justify-self-start md:justify-self-end"
              aria-label="Social media"
            >
              <span className="text-xs whitespace-nowrap text-[var(--inverse-copy)] sm:text-sm">
                Follow us on
              </span>
              <div className="flex items-center gap-4">
                <a
                  href="https://www.instagram.com/thevisionaryvoice_world/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="footer-social-link"
                >
                  <svg
                    width="32"
                    height="32"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                </a>
                <a
                  href="https://www.facebook.com/Thevisionaryvoicemagazine/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="footer-social-link"
                >
                  <svg
                    width="32"
                    height="32"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                  </svg>
                </a>
                <a
                  href="https://www.linkedin.com/company/thevisionaryvoice/home/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="footer-social-link"
                >
                  <svg
                    width="32"
                    height="32"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                    <rect width="4" height="12" x="2" y="9" />
                    <circle cx="4" cy="4" r="2" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
        <div className="footer-legal">
          <span>© 2026 The Visionary Voice. All rights reserved.</span>
          <span>Independent perspectives on global business.</span>
        </div>
      </div>
    </footer>
  );
}

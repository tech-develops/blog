"use client";

import { useSettings } from "@/lib/settings-client";

export function PrivacyView() {
  const settings = useSettings();
  const siteName = settings.siteTitle || "Lumen Blog";
  const contactEmail = settings.contactEmail || "hello@lumen.blog";
  const updated = "December 2026";

  return (
    <div className="view-fade">
      <section className="border-b border-border bg-gradient-to-b from-secondary/50 to-background">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-14 md:py-20">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            Legal
          </span>
          <h1 className="mt-4 font-serif text-4xl md:text-5xl font-bold tracking-tight">
            Privacy Policy
          </h1>
          <p className="mt-3 text-muted-foreground">Last updated: {updated}</p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
        <div className="prose-lumen">
          <p>
            This Privacy Policy explains how {siteName} (&quot;we&quot;, &quot;us&quot;)
            collects, uses and protects information when you visit our website.
            By using the site, you agree to the practices described below.
          </p>

          <h2>1. Information we collect</h2>
          <p>
            We collect two kinds of information:
          </p>
          <ul>
            <li><strong>Information you provide:</strong> when you submit our contact form we collect your name, email address, subject and message.</li>
            <li><strong>Automatic information:</strong> like most websites, our hosting provider logs basic technical data (IP address, browser type, pages visited, timestamps) for security and analytics.</li>
          </ul>

          <h2>2. How we use your information</h2>
          <ul>
            <li>To respond to your enquiries and provide the information you request.</li>
            <li>To improve our content, design and performance.</li>
            <li>To detect, prevent and address technical issues or abuse.</li>
            <li>To comply with legal obligations.</li>
          </ul>
          <p>We do not sell, rent or trade your personal information.</p>

          <h2>3. Cookies</h2>
          <p>
            We use only essential cookies required for the site to function
            (for example, the cookie that keeps an administrator logged in). We
            do not use advertising or third-party tracking cookies.
          </p>

          <h2>4. Third-party services</h2>
          <p>
            Pages on this site may embed content from third parties such as
            YouTube. When you interact with that content, the relevant
            provider&apos;s privacy policy applies. We do not control how those
            providers use the data they collect.
          </p>

          <h2>5. Data retention</h2>
          <p>
            Contact form submissions are retained for as long as needed to
            respond to your enquiry and for a reasonable period afterwards for
            record-keeping, after which they are deleted.
          </p>

          <h2>6. Your rights</h2>
          <p>
            You may request access to, correction of, or deletion of your
            personal information at any time by emailing us at{" "}
            <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
          </p>

          <h2>7. Security</h2>
          <p>
            We take reasonable technical and organisational measures to protect
            your information, including encrypted password storage and
            access-controlled admin accounts. No method of transmission over
            the internet is fully secure, however.
          </p>

          <h2>8. Changes to this policy</h2>
          <p>
            We may update this policy from time to time. The &quot;Last
            updated&quot; date at the top of this page reflects the most recent
            revision.
          </p>

          <h2>9. Contact</h2>
          <p>
            Questions about this policy? Email{" "}
            <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
          </p>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useSettings } from "@/lib/settings-client";

export function TermsView() {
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
            Terms &amp; Conditions
          </h1>
          <p className="mt-3 text-muted-foreground">Last updated: {updated}</p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
        <div className="prose-lumen">
          <p>
            These Terms &amp; Conditions govern your use of the {siteName}
            website. By accessing or using the site, you agree to be bound by
            these terms. If you do not agree, please do not use the site.
          </p>

          <h2>1. Use of the site</h2>
          <p>
            You may browse, read and share content from this site for personal,
            non-commercial use. You may not republish, redistribute or
            commercially exploit any article without written permission from us.
          </p>

          <h2>2. Intellectual property</h2>
          <p>
            All content on this site — including articles, images, graphics and
            the site design — is owned by {siteName} or its licensors and is
            protected by copyright and other intellectual property laws. You
            may quote short excerpts with attribution and a link back to the
            original article.
          </p>

          <h2>3. User-submitted content</h2>
          <p>
            When you submit a message through our contact form, you grant us a
            non-exclusive, royalty-free licence to use, reproduce and display
            that content for the purpose of responding to your enquiry. You are
            responsible for ensuring that your submission does not infringe the
            rights of any third party.
          </p>

          <h2>4. Acceptable use</h2>
          <p>You agree not to:</p>
          <ul>
            <li>Use the site in any way that breaches applicable laws or regulations.</li>
            <li>Attempt to gain unauthorised access to admin areas, other accounts or server systems.</li>
            <li>Introduce viruses, malware or any other malicious code.</li>
            <li>Scrape, harvest or otherwise extract content at scale without permission.</li>
            <li>Use the contact form to send spam, abusive or unlawful material.</li>
          </ul>

          <h2>5. Disclaimer</h2>
          <p>
            Articles on this site are provided for general information only and
            do not constitute professional advice. We make no representations
            about the accuracy or completeness of any article. You rely on
            information from this site at your own risk.
          </p>

          <h2>6. Limitation of liability</h2>
          <p>
            To the fullest extent permitted by law, {siteName} shall not be
            liable for any indirect, incidental or consequential damages
            arising from your use of, or inability to use, the site.
          </p>

          <h2>7. Third-party links and embeds</h2>
          <p>
            This site may contain links to, or embed content from, third-party
            websites. We are not responsible for the content, accuracy or
            practices of any third-party site and encourage you to read their
            terms and policies.
          </p>

          <h2>8. Changes to these terms</h2>
          <p>
            We may revise these Terms &amp; Conditions at any time. The updated
            version takes effect when posted on this page. Continued use of the
            site after changes constitutes acceptance of the new terms.
          </p>

          <h2>9. Governing law</h2>
          <p>
            These terms are governed by the laws of Sri Lanka. Any disputes
            shall be subject to the exclusive jurisdiction of the courts of
            Sri Lanka.
          </p>

          <h2>10. Contact</h2>
          <p>
            Questions about these terms? Email{" "}
            <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
          </p>
        </div>
      </div>
    </div>
  );
}

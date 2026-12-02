import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { slugify, ensureUniqueSlug, excerptFromContent } from "@/lib/blog-utils";

// GET /api/seed — idempotent. Creates default admin + sample posts + site settings if missing.
export async function GET() {
  const results: string[] = [];

  // 1. Admin user
  const adminEmail = "admin@lumen.blog";
  let admin = await db.user.findUnique({ where: { email: adminEmail } });
  if (!admin) {
    admin = await db.user.create({
      data: {
        email: adminEmail,
        name: "Site Admin",
        passwordHash: hashPassword("admin123"),
        role: "ADMIN",
      },
    });
    results.push("Created default admin user");
  } else {
    results.push("Admin user already exists");
  }

  // 2. Site settings
  const settings = await db.siteSettings.findUnique({ where: { id: "singleton" } });
  if (!settings) {
    await db.siteSettings.create({
      data: {
        id: "singleton",
        siteTitle: "Lumen Blog",
        siteTagline: "Stories, ideas and inspiration from our team",
        aboutText:
          "Lumen Blog is a place for thoughtful writing on technology, design and modern living. Our team shares insights, tutorials and stories from the field — built for curious readers who want depth without noise.",
        facebookUrl: "https://facebook.com/",
        youtubeUrl: "https://youtube.com/",
        twitterUrl: "https://twitter.com/",
        instagramUrl: "https://instagram.com/",
        contactEmail: "hello@lumen.blog",
        contactPhone: "+94 11 234 5678",
        contactAddress: "Colombo, Sri Lanka",
      },
    });
    results.push("Created site settings");
  } else {
    results.push("Site settings already exist");
  }

  // 3. Sample posts (only if none exist)
  const existingPosts = await db.post.count();
  if (existingPosts === 0) {
    const samples = [
      {
        title: "Welcome to Lumen Blog — a calmer way to read",
        category: "Announcements",
        content:
          "Welcome to **Lumen Blog** — a clean, modern home for our writing.\n\nWe built this space for readers who care about *substance over noise*. New articles will appear here every week, covering:\n\n- Product updates and behind-the-scenes notes\n- Long-form essays on technology and design\n- Practical tutorials you can apply the same day\n\n## What to expect\n\nEach post is tagged by topic so you can browse what interests you most. We keep the layout intentionally simple — your attention is the most valuable thing you can give a writer, and we respect it.\n\n> Good writing is rewriting. — Truman Capote\n\nThanks for stopping by. The next post will be live soon.",
        tags: "welcome, blog, news",
      },
      {
        title: "Five principles for designing a focused reading experience",
        category: "Design",
        content:
          "A reading-first website is a quiet act of restraint. Here are five principles we kept coming back to while designing this blog.\n\n## 1. Typography is the interface\n\nChoose one serif for headings and one sans for body. Set a comfortable measure (about 60–75 characters per line) and let line-height breathe.\n\n## 2. Whitespace is content\n\nPadding is not decoration — it tells the eye where one idea ends and the next begins.\n\n## 3. Colour should disappear\n\nOne accent colour is enough. The reader should notice the writing, not the palette.\n\n## 4. Images earn their place\n\nEvery image should explain something the text cannot. If it doesn't, remove it.\n\n## 5. Motion should serve meaning\n\nTransitions exist to orient the reader, never to perform.",
        tags: "design, typography, ux",
      },
      {
        title: "How we ship: a lightweight editorial workflow",
        category: "Process",
        content:
          "Our publishing workflow is intentionally minimal — three steps, no extra tools.\n\n## Step 1 — Draft\n\nWrite in the editor. Format with the toolbar. Embed images and YouTube clips as needed.\n\n## Step 2 — Review\n\nSave as a draft. Read it on your phone. Fix what feels off.\n\n## Step 3 — Publish\n\nFlip the status to *Published*. The post appears on the home page instantly.\n\nThat's it. The fewer steps between idea and published post, the more likely you are to actually write.",
        tags: "workflow, publishing, process",
      },
    ];

    for (const s of samples) {
      const slug = ensureUniqueSlug(slugify(s.title), []);
      const post = await db.post.create({
        data: {
          title: s.title,
          slug,
          content: s.content,
          excerpt: excerptFromContent(s.content),
          category: s.category,
          tags: s.tags,
          status: "PUBLISHED",
          authorId: admin.id,
          publishedAt: new Date(),
        },
      });
      results.push(`Created post: ${post.title}`);
    }
  } else {
    results.push(`${existingPosts} post(s) already exist`);
  }

  return NextResponse.json({ ok: true, results });
}

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { slugify, ensureUniqueSlug, excerptFromContent } from "@/lib/blog-utils";

// GET /api/posts?status=published|all|draft  (default published for public)
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") || "published";
  const limit = parseInt(searchParams.get("limit") || "50", 10);
  const category = searchParams.get("category") || undefined;
  const q = searchParams.get("q") || undefined;

  // Anyone can read published; only authed admins can read all/drafts
  let filterStatus: string[] = ["PUBLISHED"];
  if (status === "all" || status === "draft") {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    filterStatus = status === "all" ? ["PUBLISHED", "DRAFT"] : ["DRAFT"];
  }

  const where: Record<string, unknown> = { status: { in: filterStatus } };
  if (category) where.category = category;
  if (q) {
    where.OR = [
      { title: { contains: q } },
      { excerpt: { contains: q } },
      { content: { contains: q } },
    ];
  }

  const posts = await db.post.findMany({
    where,
    orderBy: { publishedAt: "desc" },
    take: limit,
    include: { author: { select: { name: true, email: true } } },
  });

  return NextResponse.json({ posts });
}

// POST /api/posts  (admin only) — create
export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const {
    title,
    content = "",
    excerpt,
    coverImage,
    category,
    tags,
    status = "DRAFT",
  } = body as {
    title?: string;
    content?: string;
    excerpt?: string;
    coverImage?: string;
    category?: string;
    tags?: string;
    status?: string;
  };

  if (!title || !title.trim()) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }

  const allSlugs = (await db.post.findMany({ select: { slug: true } })).map((p) => p.slug);
  const slug = ensureUniqueSlug(slugify(title), allSlugs);

  const finalExcerpt = excerpt?.trim() || excerptFromContent(content);

  const post = await db.post.create({
    data: {
      title: title.trim(),
      slug,
      content,
      excerpt: finalExcerpt,
      coverImage: coverImage || null,
      category: category?.trim() || null,
      tags: tags?.trim() || null,
      status,
      authorId: user.id,
      publishedAt: status === "PUBLISHED" ? new Date() : null,
    },
  });

  return NextResponse.json({ post });
}

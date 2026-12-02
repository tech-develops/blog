import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { slugify, ensureUniqueSlug, excerptFromContent } from "@/lib/blog-utils";

// GET /api/posts/[id] — by id; public can read only published
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  // Support both id and slug lookup
  const bySlug = await db.post.findUnique({ where: { slug: id } });
  const post = bySlug || (await db.post.findUnique({ where: { id } }));
  if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (post.status !== "PUBLISHED") {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });
  } else {
    // increment view count (fire-and-forget)
    db.post.update({ where: { id: post.id }, data: { views: { increment: 1 } } }).catch(() => {});
  }

  return NextResponse.json({
    post: {
      ...post,
      author: { name: "Admin" },
    },
  });
}

// PUT /api/posts/[id]
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const existing = await db.post.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const {
    title,
    content,
    excerpt,
    coverImage,
    category,
    tags,
    status,
  } = body as {
    title?: string;
    content?: string;
    excerpt?: string;
    coverImage?: string | null;
    category?: string | null;
    tags?: string | null;
    status?: string;
  };

  const data: Record<string, unknown> = {};
  if (title !== undefined && title.trim() && title !== existing.title) {
    data.title = title.trim();
    // re-slug only if slug would change
    const newSlugBase = slugify(title);
    if (newSlugBase !== existing.slug) {
      const others = (await db.post.findMany({
        where: { NOT: { id }, slug: { startsWith: newSlugBase } },
        select: { slug: true },
      })).map((p) => p.slug);
      data.slug = ensureUniqueSlug(newSlugBase, others);
    }
  }
  if (content !== undefined) data.content = content;
  if (excerpt !== undefined) data.excerpt = excerpt.trim() || excerptFromContent(content ?? existing.content);
  if (coverImage !== undefined) data.coverImage = coverImage;
  if (category !== undefined) data.category = category;
  if (tags !== undefined) data.tags = tags;
  if (status !== undefined && status !== existing.status) {
    data.status = status;
    if (status === "PUBLISHED" && !existing.publishedAt) {
      data.publishedAt = new Date();
    }
  }

  const updated = await db.post.update({ where: { id }, data });
  return NextResponse.json({ post: updated });
}

// DELETE /api/posts/[id]
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const existing = await db.post.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await db.post.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

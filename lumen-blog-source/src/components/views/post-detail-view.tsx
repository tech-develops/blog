"use client";

import { useEffect, useState } from "react";
import { dbFetch } from "@/lib/client-fetch";
import { useApp } from "@/store/app-store";
import { formatDate, estimateReadingTime } from "@/lib/blog-utils";
import { ArrowLeft, Calendar, Clock, Tag, Newspaper, Share2, Facebook, Twitter, Linkedin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import { Skeleton } from "@/components/ui/skeleton";

// Transform :::youtube VIDEO_ID | Title | Author :::
// into HTML that react-markdown with rehype-raw can render.
function transformYoutubeDirectives(markdown: string): string {
  if (!markdown) return "";
  return markdown.replace(
    /^:::youtube\s+([\w-]+)\s*\|\s*([^|]+?)\s*(?:\|\s*([^|\n]*))?\s*$/gm,
    (_full, videoId: string, title: string, author?: string) => {
      const safeTitle = (title || "YouTube video").replace(/"/g, "&quot;");
      const authorLine = author
        ? `<p style="text-align:center;font-size:0.85rem;color:var(--muted-foreground);margin-top:0.4rem;">${author.replace(/</g, "&lt;")}</p>`
        : "";
      return `<div class="youtube-embed" style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:12px;margin:1.5rem 0;background:#000;"><iframe src="https://www.youtube.com/embed/${videoId}" title="${safeTitle}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture;web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>${authorLine}`;
    }
  );
}

interface PostDetail {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImage: string | null;
  category: string | null;
  tags: string | null;
  content: string;
  status: string;
  publishedAt: string | null;
  views: number;
}

export function PostDetailView({ slug }: { slug: string }) {
  const { navigate } = useApp();
  const [post, setPost] = useState<PostDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await dbFetch(`/api/posts/${encodeURIComponent(slug)}`);
        if (!res.ok) {
          if (!cancelled) setError(res.status === 404 ? "Article not found." : "Failed to load.");
          return;
        }
        const data = await res.json();
        if (!cancelled) setPost(data.post);
      } catch {
        if (!cancelled) setError("Network error.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12 view-fade">
        <Skeleton className="h-6 w-32 mb-6" />
        <Skeleton className="h-12 w-3/4 mb-4" />
        <Skeleton className="h-4 w-1/2 mb-8" />
        <Skeleton className="h-72 w-full mb-8" />
        <div className="space-y-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-4 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-24 text-center view-fade">
        <Newspaper className="h-12 w-12 mx-auto text-muted-foreground/40" />
        <h2 className="mt-4 font-serif text-2xl font-bold">{error || "Not found"}</h2>
        <Button className="mt-6" onClick={() => navigate({ name: "home" })}>
          <ArrowLeft className="h-4 w-4 mr-1.5" /> Back to home
        </Button>
      </div>
    );
  }

  const shareUrl = typeof window !== "undefined" ? window.location.href : "";

  return (
    <article className="view-fade">
      {/* Cover */}
      {post.coverImage && (
        <div className="relative h-[40vh] min-h-[280px] w-full overflow-hidden">
          <img src={post.coverImage} alt={post.title} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/30 to-transparent" />
        </div>
      )}

      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10 md:py-14">
        <button
          onClick={() => navigate({ name: "home" })}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" /> All articles
        </button>

        {post.category && (
          <Badge className="mb-4 bg-primary/10 text-primary hover:bg-primary/15 border-0">
            {post.category}
          </Badge>
        )}
        <h1 className="font-serif text-3xl md:text-5xl font-bold leading-[1.15] tracking-tight">
          {post.title}
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">{post.excerpt}</p>

        <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-muted-foreground border-y border-border py-4">
          {post.publishedAt && (
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" /> {formatDate(post.publishedAt)}
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <Clock className="h-4 w-4" /> {estimateReadingTime(post.content)} min read
          </span>
          <span className="ml-auto flex items-center gap-1.5">
            <Share2 className="h-4 w-4" /> Share:
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
              target="_blank" rel="noopener noreferrer"
              className="ml-1 hover:text-primary"
              aria-label="Share on Facebook"
            >
              <Facebook className="h-4 w-4" />
            </a>
            <a
              href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}`}
              target="_blank" rel="noopener noreferrer"
              className="hover:text-primary"
              aria-label="Share on Twitter"
            >
              <Twitter className="h-4 w-4" />
            </a>
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
              target="_blank" rel="noopener noreferrer"
              className="hover:text-primary"
              aria-label="Share on LinkedIn"
            >
              <Linkedin className="h-4 w-4" />
            </a>
          </span>
        </div>

        {/* Content */}
        <div className="prose-lumen mt-8">
          <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
            {transformYoutubeDirectives(post.content)}
          </ReactMarkdown>
        </div>

        {/* Tags */}
        {post.tags && (
          <div className="mt-10 pt-6 border-t border-border">
            <div className="flex items-center gap-2 flex-wrap">
              <Tag className="h-4 w-4 text-muted-foreground" />
              {post.tags.split(",").map((t) => t.trim()).filter(Boolean).map((t) => (
                <Badge key={t} variant="outline">#{t}</Badge>
              ))}
            </div>
          </div>
        )}

        <div className="mt-10 text-center">
          <Button variant="outline" onClick={() => navigate({ name: "home" })}>
            <ArrowLeft className="h-4 w-4 mr-1.5" /> Back to all articles
          </Button>
        </div>
      </div>
    </article>
  );
}

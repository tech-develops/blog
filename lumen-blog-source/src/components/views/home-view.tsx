"use client";

import { useEffect, useState } from "react";
import { dbFetch } from "@/lib/client-fetch";
import { useApp } from "@/store/app-store";
import { formatDate, estimateReadingTime } from "@/lib/blog-utils";
import { Calendar, Clock, ArrowRight, Search, Tag, Newspaper } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface PostListItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImage: string | null;
  category: string | null;
  tags: string | null;
  status: string;
  publishedAt: string | null;
  content: string;
}

export function HomeView() {
  const { navigate } = useApp();
  const [posts, setPosts] = useState<PostListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [activeCat, setActiveCat] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const url = new URL("/api/posts", window.location.origin);
        url.searchParams.set("status", "published");
        if (q) url.searchParams.set("q", q);
        if (activeCat) url.searchParams.set("category", activeCat);
        const res = await dbFetch(url.toString());
        const data = await res.json();
        if (!cancelled) setPosts(data.posts || []);
      } catch {
        if (!cancelled) setPosts([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [q, activeCat]);

  const categories = Array.from(
    new Set(posts.map((p) => p.category).filter(Boolean) as string[])
  );

  const featured = posts[0];
  const rest = posts.slice(1);

  return (
    <div className="view-fade">
      {/* Hero */}
      <section className="border-b border-border bg-gradient-to-b from-secondary/60 to-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-14 md:py-20">
          <div className="max-w-3xl">
            <Badge variant="secondary" className="mb-4 gap-1.5">
              <Newspaper className="h-3 w-3" /> Latest publication
            </Badge>
            <h1 className="font-serif text-4xl md:text-6xl font-bold leading-[1.1] tracking-tight">
              Words worth your <span className="text-primary">attention.</span>
            </h1>
            <p className="mt-5 text-lg text-muted-foreground max-w-2xl">
              Thoughtful essays, practical tutorials and behind-the-scenes notes
              from our team. No noise — just writing that respects your time.
            </p>

            <div className="mt-8 max-w-md relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search articles…"
                className="pl-9 h-11 bg-background"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Categories filter */}
      {categories.length > 0 && (
        <div className="border-b border-border">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-4 flex items-center gap-2 overflow-x-auto thin-scroll">
            <button
              onClick={() => setActiveCat(null)}
              className={`shrink-0 px-3 py-1.5 text-xs font-medium rounded-full border transition-colors ${
                !activeCat ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-primary"
              }`}
            >
              All
            </button>
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setActiveCat(c === activeCat ? null : c)}
                className={`shrink-0 px-3 py-1.5 text-xs font-medium rounded-full border transition-colors ${
                  activeCat === c ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-primary"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 md:py-14">
        {loading ? (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="h-48 w-full rounded-xl" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-24">
            <Newspaper className="h-12 w-12 mx-auto text-muted-foreground/40" />
            <h3 className="mt-4 font-serif text-2xl font-bold">No articles yet</h3>
            <p className="mt-2 text-muted-foreground">
              Check back soon — fresh posts are on the way.
            </p>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Featured */}
            {featured && !q && !activeCat && (
              <article
                onClick={() => navigate({ name: "post", slug: featured.slug })}
                className="group cursor-pointer grid md:grid-cols-2 gap-8 items-center border-b border-border pb-12"
              >
                <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-secondary relative">
                  {featured.coverImage ? (
                    <img
                      src={featured.coverImage}
                      alt={featured.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="h-full w-full bg-gradient-to-br from-primary/15 to-accent/15 flex items-center justify-center">
                      <Newspaper className="h-12 w-12 text-primary/40" />
                    </div>
                  )}
                  {featured.category && (
                    <Badge className="absolute top-3 left-3 bg-primary text-primary-foreground">
                      {featured.category}
                    </Badge>
                  )}
                </div>
                <div>
                  <h2 className="font-serif text-3xl md:text-4xl font-bold leading-tight group-hover:text-primary transition-colors">
                    {featured.title}
                  </h2>
                  <p className="mt-4 text-muted-foreground text-lg line-clamp-3">
                    {featured.excerpt}
                  </p>
                  <div className="mt-5 flex items-center gap-4 text-xs text-muted-foreground">
                    {featured.publishedAt && (
                      <span className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDate(featured.publishedAt)}
                      </span>
                    )}
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {estimateReadingTime(featured.content)} min read
                    </span>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary group-hover:gap-2.5 transition-all">
                    Read article <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </article>
            )}

            {/* Grid */}
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {(featured && !q && !activeCat ? rest : posts).map((p) => (
                <article
                  key={p.id}
                  onClick={() => navigate({ name: "post", slug: p.slug })}
                  className="group cursor-pointer flex flex-col rounded-2xl border border-border bg-card overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
                >
                  <div className="aspect-[16/10] bg-secondary relative overflow-hidden">
                    {p.coverImage ? (
                      <img
                        src={p.coverImage}
                        alt={p.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="h-full w-full bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                        <Newspaper className="h-8 w-8 text-primary/30" />
                      </div>
                    )}
                    {p.category && (
                      <Badge className="absolute top-3 left-3 bg-primary/90 text-primary-foreground">
                        {p.category}
                      </Badge>
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="font-serif text-xl font-bold leading-snug group-hover:text-primary transition-colors line-clamp-2">
                      {p.title}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground line-clamp-3 flex-1">
                      {p.excerpt}
                    </p>
                    <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                      {p.publishedAt && (
                        <span className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatDate(p.publishedAt)}
                        </span>
                      )}
                      <span className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" />
                        {estimateReadingTime(p.content)} min
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Tags */}
            {!q && !activeCat && (
              <div className="border-t border-border pt-10">
                <h3 className="font-serif text-xl font-bold mb-4 flex items-center gap-2">
                  <Tag className="h-5 w-5 text-primary" /> Browse by tag
                </h3>
                <div className="flex flex-wrap gap-2">
                  {Array.from(
                    new Set(
                      posts
                        .flatMap((p) => (p.tags || "").split(","))
                        .map((t) => t.trim())
                        .filter(Boolean)
                    )
                  ).slice(0, 20).map((t) => (
                    <Badge key={t} variant="outline" className="cursor-default">
                      #{t}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

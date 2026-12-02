"use client";

import { useEffect } from "react";
import { useApp } from "@/store/app-store";
import { dbFetch } from "@/lib/client-fetch";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { DemoBanner } from "@/components/demo-banner";
import { HomeView } from "@/components/views/home-view";
import { AboutView } from "@/components/views/about-view";
import { ContactView } from "@/components/views/contact-view";
import { PrivacyView } from "@/components/views/privacy-view";
import { TermsView } from "@/components/views/terms-view";
import { PostDetailView } from "@/components/views/post-detail-view";
import { AdminLoginView } from "@/components/views/admin-login-view";
import { AdminDashboardView } from "@/components/views/admin-dashboard-view";
import { AdminMessagesView } from "@/components/views/admin-messages-view";
import { PostEditorView } from "@/components/views/post-editor-view";

export function AppShell() {
  const { view, isAuthed, setAuthed, authLoading, setAuthLoading, navigate } = useApp();

  // Check session on mount
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await dbFetch("/api/auth/me");
        const data = await res.json();
        if (!cancelled) setAuthed(!!data.authed);
      } catch {
        // ignore
      } finally {
        if (!cancelled) setAuthLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [setAuthed, setAuthLoading]);

  // Guard admin routes
  useEffect(() => {
    if (authLoading) return;
    const adminViews = ["admin-dashboard", "admin-editor", "admin-messages"];
    if (!isAuthed && adminViews.includes(view.name)) {
      navigate({ name: "admin-login" });
    }
  }, [authLoading, isAuthed, view, navigate]);

  // Seed on first load (best-effort, in background)
  useEffect(() => {
    fetch("/api/seed").catch(() => {});
  }, []);

  let content: React.ReactNode;
  switch (view.name) {
    case "home": content = <HomeView />; break;
    case "about": content = <AboutView />; break;
    case "contact": content = <ContactView />; break;
    case "privacy": content = <PrivacyView />; break;
    case "terms": content = <TermsView />; break;
    case "post": content = <PostDetailView slug={view.slug} />; break;
    case "admin-login": content = <AdminLoginView />; break;
    case "admin-dashboard": content = <AdminDashboardView />; break;
    case "admin-messages": content = <AdminMessagesView />; break;
    case "admin-editor": content = <PostEditorView postId={view.postId} />; break;
    default: content = <HomeView />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <DemoBanner />
      <Header />
      <main className="flex-1">{content}</main>
      <Footer />
    </div>
  );
}

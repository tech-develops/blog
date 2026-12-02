"use client";

import { useEffect, useState } from "react";
import { dbFetch } from "@/lib/client-fetch";

export interface SiteSettings {
  siteTitle: string;
  siteTagline: string;
  aboutText: string;
  facebookUrl: string;
  youtubeUrl: string;
  twitterUrl: string;
  instagramUrl: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
}

const DEFAULT_SETTINGS: SiteSettings = {
  siteTitle: "Lumen Blog",
  siteTagline: "Stories, ideas and inspiration",
  aboutText: "",
  facebookUrl: "",
  youtubeUrl: "",
  twitterUrl: "",
  instagramUrl: "",
  contactEmail: "",
  contactPhone: "",
  contactAddress: "",
};

let cache: SiteSettings | null = null;
const listeners = new Set<(s: SiteSettings) => void>();

export async function loadSettings(force = false): Promise<SiteSettings> {
  if (cache && !force) return cache;
  try {
    const res = await dbFetch("/api/settings");
    if (!res.ok) return cache || DEFAULT_SETTINGS;
    const data = await res.json();
    cache = { ...DEFAULT_SETTINGS, ...data };
    listeners.forEach((l) => l(cache!));
    return cache;
  } catch {
    return cache || DEFAULT_SETTINGS;
  }
}

export function useSettings() {
  const [settings, setSettings] = useState<SiteSettings>(cache || DEFAULT_SETTINGS);
  useEffect(() => {
    const l = (s: SiteSettings) => setSettings(s);
    listeners.add(l);
    loadSettings();
    return () => { listeners.delete(l); };
  }, []);
  return settings;
}

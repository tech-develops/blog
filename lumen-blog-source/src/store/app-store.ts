import { create } from "zustand";

export type View =
  | { name: "home" }
  | { name: "about" }
  | { name: "contact" }
  | { name: "privacy" }
  | { name: "terms" }
  | { name: "post"; slug: string }
  | { name: "admin-login" }
  | { name: "admin-dashboard" }
  | { name: "admin-editor"; postId?: string }
  | { name: "admin-messages" };

interface AppState {
  view: View;
  isAuthed: boolean;
  authLoading: boolean;
  navigate: (view: View) => void;
  setAuthed: (v: boolean) => void;
  setAuthLoading: (v: boolean) => void;
}

export const useApp = create<AppState>((set) => ({
  view: { name: "home" },
  isAuthed: false,
  authLoading: true,
  navigate: (view) => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
    set({ view });
  },
  setAuthed: (v) => set({ isAuthed: v }),
  setAuthLoading: (v) => set({ authLoading: v }),
}));

import { useSyncExternalStore } from "react";
import type { ExploreItem, ExploreStory } from "@/lib/explore-data";

/**
 * Posts, reels and stories the visitor creates on their own profile.
 * Kept in memory for the session: media is stored as data URLs, which are too large for localStorage.
 */
type MyContent = { items: ExploreItem[]; stories: ExploreStory[] };

const EMPTY: MyContent = { items: [], stories: [] };
const STORY_TTL_MS = 24 * 60 * 60 * 1000;

let state: MyContent = EMPTY;
const listeners = new Set<() => void>();

function commit(next: MyContent) {
  state = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useMyContent(): MyContent {
  return useSyncExternalStore(subscribe, () => state, () => EMPTY);
}

export function addMyItem(item: ExploreItem) {
  commit({ ...state, items: [item, ...state.items] });
}

export function addMyStory(media: string) {
  const now = Date.now();
  const story: ExploreStory = { id: `my-story-${now}`, profileId: "you", media: [media], expiresAt: now + STORY_TTL_MS };
  commit({ ...state, stories: [story, ...state.stories] });
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => (typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Unreadable file")));
    reader.onerror = () => reject(reader.error ?? new Error("Unreadable file"));
    reader.readAsDataURL(file);
  });
}

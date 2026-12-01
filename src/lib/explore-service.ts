import { useSyncExternalStore } from "react";
import { findProfile } from "./explore-data";

/**
 * MOCK service layer for community profiles: the visitor's follow state and the shared toast.
 * Follow state persists in localStorage under `sac-explore-state`.
 */

type State = { follows: Record<string, boolean> };
const KEY = "sac-explore-state";
const INITIAL: State = { follows: {} };
let state: State = INITIAL;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = { ...INITIAL, ...JSON.parse(raw) };
  } catch {
    /* ignore corrupt storage */
  }
}
function commit(patch: Partial<State>) {
  load();
  state = { ...state, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked */
  }
  listeners.forEach((l) => l());
}
export function useExploreState(): State {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => {
      load();
      return state;
    },
    () => INITIAL,
  );
}

const wait = (min = 200, max = 400) => new Promise<void>((r) => setTimeout(r, min + Math.random() * (max - min)));

export const isFollowing = (st: State, id: string) => st.follows[id] ?? findProfile(id)?.following ?? false;

export function toast(message: string) {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("explore-toast", { detail: message }));
}

/** Optimistic: state updates now, the promise resolves after the mock delay. */
export async function toggleFollow(profileId: string) {
  load();
  commit({ follows: { ...state.follows, [profileId]: !isFollowing(state, profileId) } });
  await wait();
}

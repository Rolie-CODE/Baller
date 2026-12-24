import { useSyncExternalStore } from "react";
import type { PlayerProfileOut, Position } from "@/api/types";

export interface RecentPlayer {
  id: number;
  first_name: string;
  last_name: string;
  position: Position;
  profile_image_url: string | null;
  school_name: string | null;
}

const KEY = "baller.recentPlayers";
const MAX = 10;
const listeners = new Set<() => void>();
let cache: RecentPlayer[] | null = null;

function read(): RecentPlayer[] {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(cache)) cache = [];
  } catch {
    cache = [];
  }
  return cache!;
}

function write(list: RecentPlayer[]) {
  cache = list;
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
  listeners.forEach((l) => l());
}

export function addRecentPlayer(p: PlayerProfileOut) {
  const entry: RecentPlayer = {
    id: p.id,
    first_name: p.first_name,
    last_name: p.last_name,
    position: p.position,
    profile_image_url: p.profile_image_url,
    school_name: p.school?.name ?? null,
  };
  const current = read();
  if (current[0]?.id === p.id && JSON.stringify(current[0]) === JSON.stringify(entry)) return;
  write([entry, ...current.filter((r) => r.id !== p.id)].slice(0, MAX));
}

export function removeRecentPlayer(id: number) {
  write(read().filter((r) => r.id !== id));
}

export function clearRecentPlayers() {
  write([]);
}

export function useRecentPlayers() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    read,
    () => [] as RecentPlayer[],
  );
}

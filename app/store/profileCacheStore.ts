import { create } from "zustand";

const DEFAULT_PUBLIC_TTL_MS = 60_000;

interface PublicCacheRecord {
  data: unknown;
  updatedAt: number;
}

interface ProfileCacheState {
  userId: string | null;
  entries: Record<string, unknown>;
  publicEntries: Record<string, PublicCacheRecord>;
  getEntry: <T>(userId: string | undefined, key: string) => T | undefined;
  setEntry: <T>(userId: string | undefined, key: string, value: T) => void;
  invalidatePrefix: (prefix: string) => void;
  getPublic: <T>(
    key: string,
    ttlMs?: number
  ) => { data: T; isFresh: boolean } | undefined;
  setPublic: <T>(key: string, value: T) => void;
  clear: () => void;
}

export const useProfileCacheStore = create<ProfileCacheState>((set, get) => ({
  userId: null,
  entries: {},
  publicEntries: {},
  getEntry: <T,>(userId: string | undefined, key: string) => {
    if (!userId) return undefined;
    const state = get();
    if (state.userId !== userId) return undefined;
    return state.entries[key] as T | undefined;
  },
  setEntry: <T,>(userId: string | undefined, key: string, value: T) => {
    if (!userId) return;
    set((state) => ({
      userId,
      entries:
        state.userId === userId
          ? { ...state.entries, [key]: value }
          : { [key]: value },
    }));
  },
  invalidatePrefix: (prefix: string) => {
    set((state) => {
      const nextEntries: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(state.entries)) {
        if (!k.startsWith(prefix)) nextEntries[k] = v;
      }
      return { entries: nextEntries };
    });
  },
  getPublic: <T,>(key: string, ttlMs = DEFAULT_PUBLIC_TTL_MS) => {
    const record = get().publicEntries[key];
    if (!record) return undefined;
    return {
      data: record.data as T,
      isFresh: Date.now() - record.updatedAt < ttlMs,
    };
  },
  setPublic: <T,>(key: string, value: T) => {
    set((state) => ({
      publicEntries: {
        ...state.publicEntries,
        [key]: { data: value, updatedAt: Date.now() },
      },
    }));
  },
  clear: () => set({ userId: null, entries: {} }),
}));

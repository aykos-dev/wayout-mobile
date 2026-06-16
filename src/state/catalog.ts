import { create } from 'zustand';
import { readJson, writeJson } from './storage';

const storageKey = 'booktrip.catalog.v1';

type StoredCatalog = {
  interestedTourIds: string[];
  recentSearches: string[];
};

type CatalogState = StoredCatalog & {
  hydrate: () => Promise<void>;
  joinTour: (tourId: string) => Promise<void>;
  withdrawInterest: (tourId: string) => Promise<void>;
  addRecentSearch: (query: string) => Promise<void>;
};

const defaultCatalog: StoredCatalog = {
  interestedTourIds: [],
  recentSearches: [],
};

export const useCatalog = create<CatalogState>((set, get) => ({
  ...defaultCatalog,
  hydrate: async () => {
    const stored = await readJson(storageKey, defaultCatalog);
    set(stored);
  },
  joinTour: async (tourId) => {
    const next = Array.from(new Set([...get().interestedTourIds, tourId]));
    set({ interestedTourIds: next });
    await writeJson(storageKey, { interestedTourIds: next, recentSearches: get().recentSearches });
  },
  withdrawInterest: async (tourId) => {
    const next = get().interestedTourIds.filter((id) => id !== tourId);
    set({ interestedTourIds: next });
    await writeJson(storageKey, { interestedTourIds: next, recentSearches: get().recentSearches });
  },
  addRecentSearch: async (query) => {
    const clean = query.trim();
    if (!clean) return;
    const next = [clean, ...get().recentSearches.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
    set({ recentSearches: next });
    await writeJson(storageKey, { interestedTourIds: get().interestedTourIds, recentSearches: next });
  },
}));

import { create } from 'zustand';
import type { DestinationCategory, TravelerProfile } from '@/types';
import { quickRegister } from '@/api/auth';
import { readJson, writeJson } from './storage';

const storageKey = 'booktrip.auth.v2';

type StoredAuth = {
  hasCompletedOnboarding: boolean;
  profile: TravelerProfile;
  accessToken: string | null;
};

type AuthState = StoredAuth & {
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  completeOnboarding: (profile: TravelerProfile) => Promise<void>;
  updateProfile: (profile: Partial<TravelerProfile>) => Promise<void>;
};

const VALID: DestinationCategory[] = [
  'waterfall',
  'peak',
  'lake',
  'canyon',
  'cave',
];

function sanitiseCats(input: unknown): DestinationCategory[] {
  if (!Array.isArray(input)) return [];
  return input.filter((v): v is DestinationCategory =>
    typeof v === 'string' && (VALID as string[]).includes(v),
  );
}

export const defaultProfile: TravelerProfile = {
  name: '',
  phone: '',
  email: null,
  preferredCategories: [],
  maxBudget: 1_000_000,
};

const defaultAuth: StoredAuth = {
  hasCompletedOnboarding: false,
  profile: defaultProfile,
  accessToken: null,
};

export const useAuth = create<AuthState>((set, get) => ({
  ...defaultAuth,
  isHydrated: false,
  hydrate: async () => {
    const stored = await readJson(storageKey, defaultAuth);
    set({
      ...defaultAuth,
      ...stored,
      profile: {
        ...defaultProfile,
        ...stored.profile,
        preferredCategories: sanitiseCats(stored.profile?.preferredCategories),
      },
      accessToken: stored.accessToken ?? null,
      isHydrated: true,
    });
  },
  completeOnboarding: async (profile) => {
    const registered = await quickRegister(profile);
    const next = {
      hasCompletedOnboarding: true,
      profile: { ...registered.profile, preferredCategories: profile.preferredCategories ?? [] },
      accessToken: registered.accessToken,
    };
    set(next);
    await writeJson(storageKey, next);
  },
  updateProfile: async (profile) => {
    const merged: TravelerProfile = { ...get().profile, ...profile };
    let accessToken = get().accessToken;
    let savedProfile = merged;
    if (merged.name && merged.phone) {
      const registered = await quickRegister(merged);
      // Server doesn't yet store preferred categories — keep the client's
      // value so the For-You query still works.
      savedProfile = {
        ...registered.profile,
        preferredCategories: merged.preferredCategories,
        maxBudget: merged.maxBudget,
      };
      accessToken = registered.accessToken;
    }
    const stored: StoredAuth = {
      hasCompletedOnboarding: get().hasCompletedOnboarding,
      profile: savedProfile,
      accessToken,
    };
    set({ profile: savedProfile, accessToken });
    await writeJson(storageKey, stored);
  },
}));

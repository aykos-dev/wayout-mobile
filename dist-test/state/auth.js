"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useAuth = exports.defaultProfile = void 0;
const zustand_1 = require("zustand");
const auth_1 = require("@/api/auth");
const storage_1 = require("./storage");
const storageKey = 'booktrip.auth.v2';
const VALID = [
    'waterfall',
    'peak',
    'lake',
    'canyon',
    'cave',
];
function sanitiseCats(input) {
    if (!Array.isArray(input))
        return [];
    return input.filter((v) => typeof v === 'string' && VALID.includes(v));
}
exports.defaultProfile = {
    name: '',
    phone: '',
    email: null,
    preferredCategories: [],
    maxBudget: 1000000,
};
const defaultAuth = {
    hasCompletedOnboarding: false,
    profile: exports.defaultProfile,
    accessToken: null,
};
exports.useAuth = (0, zustand_1.create)((set, get) => ({
    ...defaultAuth,
    isHydrated: false,
    hydrate: async () => {
        const stored = await (0, storage_1.readJson)(storageKey, defaultAuth);
        set({
            ...defaultAuth,
            ...stored,
            profile: {
                ...exports.defaultProfile,
                ...stored.profile,
                preferredCategories: sanitiseCats(stored.profile?.preferredCategories),
            },
            accessToken: stored.accessToken ?? null,
            isHydrated: true,
        });
    },
    completeOnboarding: async (profile) => {
        const registered = await (0, auth_1.quickRegister)(profile);
        const next = {
            hasCompletedOnboarding: true,
            profile: { ...registered.profile, preferredCategories: profile.preferredCategories ?? [] },
            accessToken: registered.accessToken,
        };
        set(next);
        await (0, storage_1.writeJson)(storageKey, next);
    },
    updateProfile: async (profile) => {
        const merged = { ...get().profile, ...profile };
        let accessToken = get().accessToken;
        let savedProfile = merged;
        if (merged.name && merged.phone) {
            const registered = await (0, auth_1.quickRegister)(merged);
            // Server doesn't yet store preferred categories — keep the client's
            // value so the For-You query still works.
            savedProfile = {
                ...registered.profile,
                preferredCategories: merged.preferredCategories,
                maxBudget: merged.maxBudget,
            };
            accessToken = registered.accessToken;
        }
        const stored = {
            hasCompletedOnboarding: get().hasCompletedOnboarding,
            profile: savedProfile,
            accessToken,
        };
        set({ profile: savedProfile, accessToken });
        await (0, storage_1.writeJson)(storageKey, stored);
    },
}));

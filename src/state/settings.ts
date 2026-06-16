import { create } from 'zustand';
import type { NotificationPreferences } from '@/types';
import { readJson, writeJson } from './storage';

const storageKey = 'booktrip.settings.v1';

type SettingsState = {
  notifications: NotificationPreferences;
  hydrate: () => Promise<void>;
  toggleNotification: (key: keyof NotificationPreferences) => Promise<void>;
};

const defaultNotifications: NotificationPreferences = {
  priceChanged: true,
  seatsUpdated: true,
  tourCancelled: true,
  savedSearchAlerts: true,
};

export const useSettings = create<SettingsState>((set, get) => ({
  notifications: defaultNotifications,
  hydrate: async () => {
    const notifications = await readJson(storageKey, defaultNotifications);
    set({ notifications });
  },
  toggleNotification: async (key) => {
    const next = { ...get().notifications, [key]: !get().notifications[key] };
    set({ notifications: next });
    await writeJson(storageKey, next);
  },
}));

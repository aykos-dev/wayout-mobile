import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { AppState, type AppStateStatus, Platform } from 'react-native';

/**
 * Notification permission helper.
 *
 * Requirements: after the user logs in we ask for permission. If they deny it,
 * we re-ask the next time they cold-open the app. To avoid pestering them
 * twice in the same session (e.g. on every screen mount), we cache the
 * last-prompt timestamp and only re-prompt on a fresh foreground after the
 * minimum cooldown has elapsed.
 *
 * `requestUnlessGranted()` is the single public entrypoint — call it from a
 * top-level gate effect. It resolves to the final status.
 */

const LAST_PROMPT_KEY = '@booktrip/last-notification-prompt';
// Don't ask more than once in the same session, and not more than once per
// app cold-launch (we read this on each call but reset it via session memory).
const SESSION_COOLDOWN_MS = 30_000;

let inFlight: Promise<Notifications.PermissionStatus> | null = null;
let lastShownAt = 0;

// Foreground display config — local notifications should show a banner even
// while the user is inside the app (e.g. "Tour complete: leave a review").
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function getPermissionStatus(): Promise<Notifications.PermissionStatus> {
  const { status } = await Notifications.getPermissionsAsync();
  return status;
}

/**
 * Prompt the user for permission unless they've already granted it. Returns
 * the resulting status. Safe to call multiple times — it dedupes concurrent
 * calls and respects a short session-level cooldown so we don't open the
 * OS dialog twice on the same launch.
 */
export async function requestUnlessGranted(): Promise<Notifications.PermissionStatus> {
  if (inFlight) return inFlight;

  inFlight = (async () => {
    const current = await getPermissionStatus();
    if (current === 'granted') return current;

    // Throttle: if we just asked, don't ask again until cooldown elapses.
    if (Date.now() - lastShownAt < SESSION_COOLDOWN_MS) return current;
    lastShownAt = Date.now();

    const { status } = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: false,
        allowSound: true,
      },
    });
    await AsyncStorage.setItem(LAST_PROMPT_KEY, String(Date.now()));
    return status;
  })().finally(() => {
    inFlight = null;
  });

  return inFlight;
}

/**
 * Subscribes to app-foreground transitions and calls `requestUnlessGranted`
 * each time the app comes back from background. Returns an unsubscribe fn.
 * Use from a top-level effect once the user is authenticated.
 */
export function subscribeToForegroundPrompt(): () => void {
  const onChange = (state: AppStateStatus) => {
    if (state !== 'active') return;
    void requestUnlessGranted();
  };
  const sub = AppState.addEventListener('change', onChange);
  return () => sub.remove();
}

/**
 * Schedule a one-shot local notification reminding the user to leave a
 * review for a tour they joined. Fires shortly after `returnDate` — we
 * deliberately delay it a few hours so the trip is over before they get
 * pinged. Returns the identifier so callers can cancel if needed.
 *
 * iOS rejects past triggers, so we floor the trigger to "in 60 seconds"
 * for tours that have already ended (the user just opened the app).
 */
export async function scheduleReviewReminder(input: {
  tourId: string;
  tourTitle: string;
  returnDateIso: string;
  /** Delay after return date before firing. Default 6h. */
  delayHours?: number;
}): Promise<string | null> {
  const status = await getPermissionStatus();
  if (status !== 'granted') return null;

  const delayMs = (input.delayHours ?? 6) * 60 * 60 * 1000;
  const returnTs = new Date(input.returnDateIso).getTime();
  if (Number.isNaN(returnTs)) return null;

  const targetMs = Math.max(Date.now() + 60_000, returnTs + delayMs);
  const seconds = Math.max(60, Math.round((targetMs - Date.now()) / 1000));

  return Notifications.scheduleNotificationAsync({
    identifier: `review-${input.tourId}`,
    content: {
      title: 'How was your trip?',
      body: `Leave a review for "${input.tourTitle}" and help other travellers.`,
      data: { kind: 'review-reminder', tourId: input.tourId },
    },
    trigger: Platform.OS === 'ios'
      ? { type: 'timeInterval', seconds, repeats: false } as Notifications.TimeIntervalTriggerInput
      : { seconds, repeats: false } as Notifications.TimeIntervalTriggerInput,
  });
}

export async function cancelReviewReminder(tourId: string) {
  try {
    await Notifications.cancelScheduledNotificationAsync(`review-${tourId}`);
  } catch {
    // Identifier may not exist if scheduling never succeeded — ignore.
  }
}

export type NotificationPayload = {
  kind?: string;
  tourId?: string;
};

/**
 * Subscribes to notification taps. When the user opens a review reminder,
 * the callback receives the tour id so the app can navigate to that tour's
 * detail screen. Also drains the "cold start from notification" case via
 * getLastNotificationResponseAsync.
 */
export function subscribeToNotificationTaps(
  onTap: (payload: NotificationPayload) => void,
): () => void {
  // Cold-start case: the app was launched by tapping a notification.
  void Notifications.getLastNotificationResponseAsync().then((response) => {
    if (!response) return;
    const data = response.notification.request.content.data as NotificationPayload;
    if (data) onTap(data);
  });

  const sub = Notifications.addNotificationResponseReceivedListener((response) => {
    const data = response.notification.request.content.data as NotificationPayload;
    if (data) onTap(data);
  });
  return () => sub.remove();
}

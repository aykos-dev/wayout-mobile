import {
  NavigationContainer,
  useNavigationContainerRef,
} from '@react-navigation/native';
import { QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useEffect } from 'react';
import { RootNavigator } from '@/navigation/root-navigator';
import { queryClient } from '@/lib/query-client';
import { useAuth } from '@/lib/auth';
import { hydrateI18n } from '@/lib/i18n';
import {
  requestUnlessGranted,
  subscribeToForegroundPrompt,
  subscribeToNotificationTaps,
} from '@/lib/notifications';
import type { RootStackParamList } from '@/navigation/types';
import { useCatalog } from '@/state/catalog';
import { useSettings } from '@/state/settings';

export default function App() {
  const hydrateAuth = useAuth((s) => s.hydrate);
  const hydrateCatalog = useCatalog((s) => s.hydrate);
  const hydrateSettings = useSettings((s) => s.hydrate);
  const isAuthenticated = useAuth((s) => Boolean(s.accessToken));
  const navRef = useNavigationContainerRef<RootStackParamList>();

  useEffect(() => {
    void hydrateAuth();
    void hydrateCatalog();
    void hydrateSettings();
    void hydrateI18n();
  }, [hydrateAuth, hydrateCatalog, hydrateSettings]);

  // Notification permission flow. We only ask once the user is signed in —
  // before that, the prompt would be confusing context-free. After auth,
  // we ask immediately; if they decline, the foreground subscription keeps
  // re-asking on every cold open / resume until they say yes.
  useEffect(() => {
    if (!isAuthenticated) return;
    void requestUnlessGranted();
    const unsubscribe = subscribeToForegroundPrompt();
    return unsubscribe;
  }, [isAuthenticated]);

  // Handle taps on the local "leave a review" reminders. We need to send the
  // user to the tour detail with the review composer pre-opened — TourDetail
  // reads `openReview` from its route params and pushes `WriteReview` once
  // the tour data hydrates. Cold-start delivery can race the navigation ref
  // mounting; we retry briefly so a notification-launched app still lands
  // on the right screen.
  useEffect(() => {
    const unsubscribe = subscribeToNotificationTaps(({ kind, tourId }) => {
      if (kind !== 'review-reminder' || !tourId) return;
      const go = () => {
        if (navRef.isReady()) {
          navRef.navigate('TourDetail', { tourId, openReview: true });
          return true;
        }
        return false;
      };
      if (go()) return;
      // Nav not ready yet (cold start). Poll briefly — at most 10 tries
      // over ~2s — then give up. The MyTours banner is the fallback.
      let attempts = 0;
      const interval = setInterval(() => {
        attempts += 1;
        if (go() || attempts >= 10) clearInterval(interval);
      }, 200);
    });
    return unsubscribe;
  }, [navRef]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <NavigationContainer ref={navRef}>
            <RootNavigator />
            <StatusBar style="dark" />
          </NavigationContainer>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

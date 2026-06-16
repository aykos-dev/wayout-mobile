import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { FlashList, ListRenderItemInfo } from '@shopify/flash-list';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { ChevronRight, Star } from 'lucide-react-native';
import { Chip } from '@/components/Chip';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { TourCard } from '@/components/TourCard';
import { useMyInterestsQuery } from '@/api/booktrip';
import { splitInterestedTours } from '@/lib/tour-utils';
import { colors, spacing } from '@/theme';
import type { RootStackParamList } from '@/navigation/types';
import type { Tour } from '@/types';

type Navigation = NativeStackNavigationProp<RootStackParamList>;
type Segment = 'upcoming' | 'past';

export function MyToursScreen() {
  const navigation = useNavigation<Navigation>();
  const interestsQuery = useMyInterestsQuery();
  // const cancelInterest = useCancelInterestMutation();
  const [segment, setSegment] = useState<Segment>('upcoming');

  const pendingTours = useMemo(
    () => (interestsQuery.data ?? []).filter((row) => row.status === 'pending').map((row) => row.tour),
    [interestsQuery.data],
  );
  const split = useMemo(() => splitInterestedTours(pendingTours, pendingTours.map((tour) => tour.id)), [pendingTours]);
  const data = segment === 'upcoming' ? split.upcoming : split.past;

  const openTour = useCallback((tourId: string) => {
    navigation.navigate('TourDetail', { tourId });
  }, [navigation]);

  // const withdrawFirst = useCallback(() => {
  //   if (data[0]) void cancelInterest.mutateAsync(data[0].id);
  // }, [cancelInterest, data]);

  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<Tour>) => (
      <TourCard tour={item} index={index} joined onPress={openTour} />
    ),
    [openTour],
  );

  const reviewPromptTour = useMemo(
    () => (segment === 'past' ? split.past[0] : null),
    [segment, split.past],
  );

  const header = useMemo(() => (
    <View style={styles.header}>
      <Text style={styles.title}>My tours</Text>
      <Text style={styles.subtitle}>Your backend join requests, split into upcoming and past departures.</Text>
      <View style={styles.chips}>
        <Chip label={`Upcoming ${split.upcoming.length}`} active={segment === 'upcoming'} onPress={() => setSegment('upcoming')} />
        <Chip label={`Past ${split.past.length}`} active={segment === 'past'} onPress={() => setSegment('past')} />
      </View>
      {reviewPromptTour && (
        <Pressable
          onPress={() => openTour(reviewPromptTour.id)}
          style={styles.reviewBanner}
        >
          <View style={styles.reviewBannerIcon}>
            <Star size={18} color={colors.tealDark} fill={colors.tealDark} strokeWidth={0} />
          </View>
          <View style={styles.reviewBannerText}>
            <Text style={styles.reviewBannerTitle}>How was your trip?</Text>
            <Text style={styles.reviewBannerBody} numberOfLines={1}>
              Share what you thought of "{reviewPromptTour.title}".
            </Text>
          </View>
          <ChevronRight size={18} color={colors.tealDark} />
        </Pressable>
      )}
    </View>
  ), [openTour, reviewPromptTour, segment, split.past.length, split.upcoming.length]);

  const empty = useMemo(() => (
    <View style={styles.empty}>
      <Text style={styles.emptyTitle}>No {segment} tours yet</Text>
      <Text style={styles.emptyText}>Browse the catalog and tap "I'm interested" when something feels right.</Text>
      <PrimaryButton label="Explore tours" onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })} />
    </View>
  ), [navigation, segment]);

  return (
    <Screen>
      <FlashList
        data={data}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        estimatedItemSize={318}
        ListHeaderComponent={header}
        ListEmptyComponent={interestsQuery.isLoading ? <ActivityIndicator color={colors.primary} /> : empty}
        contentContainerStyle={styles.list}
      />
      {/* {data.length > 0 && segment === 'upcoming' ? (
        <View style={styles.actionBar}>
          <PrimaryButton label="Withdraw next trip" tone="secondary" onPress={withdrawFirst} />
        </View>
      ) : null} */}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    padding: spacing.lg,
  },
  header: {
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  title: {
    color: colors.ink,
    fontSize: 28,
    fontWeight: '700',
  },
  subtitle: {
    color: colors.inkMuted,
    fontSize: 15,
    lineHeight: 22,
  },
  chips: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  empty: {
    minHeight: 320,
    justifyContent: 'center',
    gap: spacing.md,
  },
  emptyTitle: {
    color: colors.ink,
    fontSize: 24,
    fontWeight: '600',
  },
  emptyText: {
    color: colors.inkMuted,
    fontSize: 15,
    lineHeight: 22,
  },
  actionBar: {
    borderTopWidth: 1,
    borderTopColor: colors.lineSoft,
    backgroundColor: colors.canvas,
    padding: spacing.lg,
  },
  reviewBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  reviewBannerIcon: {
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: colors.canvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewBannerText: { flex: 1, gap: 2 },
  reviewBannerTitle: { color: colors.ink, fontSize: 14, fontWeight: '800' },
  reviewBannerBody: { color: colors.body, fontSize: 12 },
});

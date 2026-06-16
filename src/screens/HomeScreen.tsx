import { memo, useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { FlashList, ListRenderItemInfo } from '@shopify/flash-list';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { Image } from 'expo-image';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SlidersHorizontal, BellRing } from 'lucide-react-native';
import { Screen } from '@/components/Screen';
import { TourCard } from '@/components/TourCard';
import { SectionHeader } from '@/components/SectionHeader';
import { FeaturedHero } from '@/components/FeaturedHero';
import { OutwayLogo } from '@/components/OutwayLogo';
import { CategoryChip } from '@/components/CategoryChip';
import { FilterSheet } from '@/components/FilterSheet';
import {
  useFeaturedToursQuery,
  useForYouToursQuery,
  useInterestTourIds,
  useOrganizationsQuery,
  useToursQuery,
  useWeekendToursQuery,
} from '@/api/booktrip';
import { useAuth } from '@/lib/auth';
import { colors, spacing } from '@/theme';
import type { RootStackParamList } from '@/navigation/types';
import type { ApiOrganization } from '@/api/types';
import type { DestinationCategory, Tour, TourFilters } from '@/types';

type Navigation = NativeStackNavigationProp<RootStackParamList>;

const ALL_CATEGORIES: DestinationCategory[] = [
  'waterfall',
  'peak',
  'lake',
  'canyon',
  'cave',
];

/**
 * Discovery-first home. Editorial sections at the top (Featured hero,
 * This weekend, For-you / Trending, Browse by category), with the open
 * "All tours" grid below.
 *
 * Filters live in a bottom sheet behind a single icon, so the hero space
 * isn't eaten by tabs that 90% of users ignore.
 */
export function HomeScreen() {
  const navigation = useNavigation<Navigation>();
  const profile = useAuth((state) => state.profile);
  const [filters, setFilters] = useState<TourFilters>({ sort: 'earliest' });
  const [filterOpen, setFilterOpen] = useState(false);

  const featuredQuery = useFeaturedToursQuery();
  const weekendQuery = useWeekendToursQuery();
  const forYouQuery = useForYouToursQuery(profile.preferredCategories);
  const orgsQuery = useOrganizationsQuery();
  const allToursQuery = useToursQuery(filters);
  const interestIdsQuery = useInterestTourIds();

  const openTour = useCallback(
    (tourId: string) => navigation.navigate('TourDetail', { tourId }),
    [navigation],
  );

  const openOrg = useCallback(
    (orgId: string) => navigation.navigate('OrganizationDetail', { orgId }),
    [navigation],
  );

  // Tapping a category from "Browse by category" toggles it in the live
  // filter set — feels snappier than navigating away just to scroll back.
  const openCategory = useCallback((cat: DestinationCategory) => {
    setFilters((prev) => {
      const has = prev.categories?.includes(cat);
      const nextCats = has
        ? (prev.categories ?? []).filter((c) => c !== cat)
        : [...(prev.categories ?? []), cat];
      return { ...prev, categories: nextCats.length > 0 ? nextCats : undefined };
    });
  }, []);

  const applyFilters = useCallback((next: TourFilters) => setFilters(next), []);
  const closeSheet = useCallback(() => setFilterOpen(false), []);
  const openSheet = useCallback(() => setFilterOpen(true), []);

  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<Tour>) => (
      <View style={styles.cardSlot}>
        <TourCard
          tour={item}
          index={index}
          joined={interestIdsQuery.data.includes(item.id)}
          onPress={openTour}
        />
      </View>
    ),
    [interestIdsQuery.data, openTour],
  );

  const keyExtractor = useCallback((tour: Tour) => tour.id, []);

  const activeFilterCount = useMemo(() => {
    let n = 0;
    if (filters.categories?.length) n++;
    if (filters.difficulty) n++;
    if (filters.duration && filters.duration !== 'any') n++;
    if (filters.maxPrice) n++;
    if (filters.sort && filters.sort !== 'earliest') n++;
    if (filters.onlyAvailable) n++;
    return n;
  }, [filters]);

  const header = useMemo(
    () => (
      <View>
        <Animated.View entering={FadeInDown.springify()} style={styles.topline}>
          <View style={styles.greeting}>
            <OutwayLogo size={38} />
            <Text style={styles.eyebrow}>
              Hi{profile.name ? `, ${profile.name.split(' ')[0]}` : ''}
            </Text>
            <Text style={styles.title}>Where to next?</Text>
          </View>
          <View style={styles.actions}>
            <Pressable hitSlop={8} onPress={openSheet} style={styles.iconBtn}>
              <SlidersHorizontal size={20} color={colors.ink} />
              {activeFilterCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{activeFilterCount}</Text>
                </View>
              )}
            </Pressable>
            <View style={styles.iconBtn}>
              <BellRing size={20} color={colors.ink} />
            </View>
          </View>
        </Animated.View>

        {featuredQuery.data && featuredQuery.data.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <SectionHeader
                title="Featured this season"
                subtitle="Hand-picked by our editors"
              />
            </View>
            <FeaturedHero tours={featuredQuery.data} onPress={openTour} />
          </View>
        )}

        {weekendQuery.data && weekendQuery.data.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <SectionHeader
                title="Must go this weekend"
                subtitle="Departing in the next 7 days"
              />
            </View>
            <HorizontalRail
              tours={weekendQuery.data}
              onPress={openTour}
              joinedIds={interestIdsQuery.data}
            />
          </View>
        )}

        {forYouQuery.data && forYouQuery.data.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <SectionHeader
                title={
                  profile.preferredCategories.length > 0 ? 'For you' : 'Trending now'
                }
                subtitle={
                  profile.preferredCategories.length > 0
                    ? 'Based on the categories you love'
                    : 'What other travellers are booking'
                }
              />
            </View>
            <HorizontalRail
              tours={forYouQuery.data}
              onPress={openTour}
              joinedIds={interestIdsQuery.data}
            />
          </View>
        )}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <SectionHeader title="Browse by category" />
          </View>
          <View style={styles.categories}>
            {ALL_CATEGORIES.map((cat) => (
              <CategoryChip
                key={cat}
                category={cat}
                onPress={openCategory}
                size="md"
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <SectionHeader
              title="All tours"
              subtitle={`${allToursQuery.data?.total ?? 0} departures`}
            />
          </View>
        </View>
        {orgsQuery.data && orgsQuery.data.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <SectionHeader
                title="Top organizations"
                subtitle="Trusted tour operators"
                onSeeAll={() => navigation.navigate('Organizations')}
              />
            </View>
            <OrganizationRail orgs={orgsQuery.data} onPress={openOrg} />
          </View>
        )}
      </View>
    ),
    [
      profile.name,
      profile.preferredCategories.length,
      featuredQuery.data,
      weekendQuery.data,
      forYouQuery.data,
      orgsQuery.data,
      allToursQuery.data?.total,
      interestIdsQuery.data,
      openTour,
      openOrg,
      openCategory,
      activeFilterCount,
      openSheet,
      navigation,
    ],
  );

  const data = allToursQuery.data?.items ?? [];

  return (
    <Screen>
      <FlashList
        data={data}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        estimatedItemSize={380}
        ListHeaderComponent={header}
        ListEmptyComponent={
          allToursQuery.isLoading ? (
            <ActivityIndicator color={colors.primary} style={styles.spinner} />
          ) : (
            <Text style={styles.empty}>No tours match — try clearing filters.</Text>
          )
        }
        contentContainerStyle={styles.list}
        removeClippedSubviews
      />
      <FilterSheet
        visible={filterOpen}
        initial={filters}
        onApply={applyFilters}
        onClose={closeSheet}
      />
    </Screen>
  );
}

interface RailProps {
  tours: Tour[];
  onPress: (tourId: string) => void;
  joinedIds: string[];
}

const HorizontalRail = ({ tours, onPress, joinedIds }: RailProps) => {
  const renderItem = useCallback(
    ({ item, index }: { item: Tour; index: number }) => (
      <TourCard
        tour={item}
        index={index}
        variant="compact"
        joined={joinedIds.includes(item.id)}
        onPress={onPress}
      />
    ),
    [joinedIds, onPress],
  );
  const keyExtractor = useCallback((t: Tour) => t.id, []);
  return (
    <FlatList
      horizontal
      data={tours}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.rail}
      removeClippedSubviews
    />
  );
};

interface OrgRailProps {
  orgs: ApiOrganization[];
  onPress: (orgId: string) => void;
}

const ORG_CARD_WIDTH = 140;

const OrganizationRail = memo(function OrganizationRail({ orgs, onPress }: OrgRailProps) {
  const renderItem = useCallback(
    ({ item }: { item: ApiOrganization }) => (
      <Pressable
        onPress={() => onPress(item.id)}
        style={({ pressed }) => [styles.orgCard, pressed && styles.orgCardPressed]}
      >
        <View style={styles.orgAvatar}>
          {item.logoUrl ? (
            <Image
              source={{ uri: item.logoUrl }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              cachePolicy="memory-disk"
            />
          ) : (
            <Text style={styles.orgInitials}>
              {item.name.split(' ').map((s) => s[0]).slice(0, 2).join('').toUpperCase()}
            </Text>
          )}
        </View>
        <Text style={styles.orgName} numberOfLines={2}>{item.name}</Text>
      </Pressable>
    ),
    [onPress],
  );
  const keyExtractor = useCallback((org: ApiOrganization) => org.id, []);
  return (
    <FlatList
      horizontal
      data={orgs}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.rail}
      removeClippedSubviews
    />
  );
});

const styles = StyleSheet.create({
  list: { paddingTop: spacing.lg, paddingBottom: spacing.xxl },
  cardSlot: { paddingHorizontal: spacing.xl },
  topline: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.xl,
  },
  greeting: { flex: 1, gap: spacing.xs },
  eyebrow: { color: colors.inkMuted, fontSize: 13, fontWeight: '600' },
  title: {
    color: colors.ink,
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginTop: 4,
  },
  actions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: colors.surfaceStrong,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: { color: colors.paper, fontSize: 10, fontWeight: '800' },
  section: { marginBottom: spacing.xl },
  sectionHeader: { paddingHorizontal: spacing.xl },
  rail: { paddingHorizontal: spacing.xl, paddingBottom: spacing.sm },
  orgCard: {
    width: ORG_CARD_WIDTH,
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: 16,
    backgroundColor: colors.surfaceSoft,
    borderWidth: 1,
    borderColor: colors.lineSoft,
    marginRight: spacing.md
  },
  orgCardPressed: { opacity: 0.92, transform: [{ scale: 0.97 }] },
  orgAvatar: {
    width: 64,
    height: 64,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: colors.surfaceStrong,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  orgInitials: { color: colors.ink, fontWeight: '700', fontSize: 18 },
  orgName: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 17,
  },
  categories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
  spinner: { marginTop: spacing.xl },
  empty: {
    color: colors.inkMuted,
    fontSize: 15,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xl,
  },
});

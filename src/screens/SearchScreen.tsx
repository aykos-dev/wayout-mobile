import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { FlashList, ListRenderItemInfo } from '@shopify/flash-list';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { Search as SearchIcon, SlidersHorizontal } from 'lucide-react-native';
import { Chip } from '@/components/Chip';
import { FilterSheet } from '@/components/FilterSheet';
import { OrganizationCard } from '@/components/OrganizationCard';
import { Screen } from '@/components/Screen';
import { TourCard } from '@/components/TourCard';
import { useInterestTourIds, useOrganizationsQuery, useToursQuery } from '@/api/booktrip';
import { useCatalog } from '@/state/catalog';
import { colors, spacing } from '@/theme';
import type { RootStackParamList } from '@/navigation/types';
import type { Tour, TourFilters } from '@/types';

type Navigation = NativeStackNavigationProp<RootStackParamList>;

export function SearchScreen() {
  const navigation = useNavigation<Navigation>();
  const recentSearches = useCatalog((state) => state.recentSearches);
  const addRecentSearch = useCatalog((state) => state.addRecentSearch);
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<TourFilters>({ sort: 'earliest', onlyAvailable: true });
  const [filterOpen, setFilterOpen] = useState(false);

  const toursQuery = useToursQuery({ ...filters, query });
  const organizationsQuery = useOrganizationsQuery();
  const interestIdsQuery = useInterestTourIds();
  const data = toursQuery.data?.items ?? [];
  const matchingOrganizations = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    return (organizationsQuery.data ?? [])
      .filter((org) => {
        const haystack = [org.name, org.description, org.contactPhone, org.contactEmail]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(needle);
      })
      .slice(0, 4);
  }, [organizationsQuery.data, query]);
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

  const submitSearch = useCallback(() => {
    void addRecentSearch(query);
  }, [addRecentSearch, query]);

  const openTour = useCallback((tourId: string) => {
    void addRecentSearch(query);
    navigation.navigate('TourDetail', { tourId });
  }, [addRecentSearch, navigation, query]);

  const openOrganization = useCallback((orgId: string) => {
    void addRecentSearch(query);
    navigation.navigate('OrganizationDetail', { orgId });
  }, [addRecentSearch, navigation, query]);

  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<Tour>) => (
      <TourCard
        tour={item}
        index={index}
        joined={interestIdsQuery.data.includes(item.id)}
        onPress={openTour}
      />
    ),
    [interestIdsQuery.data, openTour],
  );

  const openSheet = useCallback(() => setFilterOpen(true), []);
  const closeSheet = useCallback(() => setFilterOpen(false), []);
  const applyFilters = useCallback((next: TourFilters) => setFilters(next), []);

  const header = useMemo(() => (
    <View style={styles.header}>
      <View style={styles.titleRow}>
        <Text style={styles.title}>Search trips</Text>
        <Pressable hitSlop={8} onPress={openSheet} style={styles.iconBtn}>
          <SlidersHorizontal size={20} color={colors.ink} />
          {activeFilterCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{activeFilterCount}</Text>
            </View>
          )}
        </Pressable>
      </View>
      <View style={styles.searchBox}>
        <SearchIcon size={18} color={colors.inkMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={submitSearch}
          placeholder="Destination, org, tag..."
          placeholderTextColor={colors.inkMuted}
          style={styles.input}
          returnKeyType="search"
        />
      </View>
      {recentSearches.length > 0 ? (
        <View style={styles.chips}>
          {recentSearches.map((item) => (
            <Chip key={item} label={item} active={query === item} onPress={() => setQuery(item)} />
          ))}
        </View>
      ) : null}
      {matchingOrganizations.length > 0 ? (
        <View style={styles.orgResults}>
          <Text style={styles.orgResultsTitle}>Organizations</Text>
          {matchingOrganizations.map((org) => (
            <OrganizationCard
              key={org.id}
              name={org.name}
              logoUrl={org.logoUrl ?? undefined}
              onPress={() => openOrganization(org.id)}
            />
          ))}
        </View>
      ) : null}
      <Text style={styles.count}>
        {data.length} matching tours
        {matchingOrganizations.length > 0 ? ` · ${matchingOrganizations.length} organizations` : ''}
      </Text>
    </View>
  ), [
    activeFilterCount,
    data.length,
    matchingOrganizations,
    openSheet,
    openOrganization,
    query,
    recentSearches,
    submitSearch,
  ]);

  return (
    <Screen>
      <>
        <FlashList
          data={data}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          estimatedItemSize={318}
          ListHeaderComponent={header}
          ListEmptyComponent={toursQuery.isLoading ? <ActivityIndicator color={colors.primary} /> : <Text style={styles.count}>No matching tours.</Text>}
          contentContainerStyle={styles.list}
        />
        <FilterSheet
          visible={filterOpen}
          initial={filters}
          onApply={applyFilters}
          onClose={closeSheet}
        />
      </>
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
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  title: {
    color: colors.ink,
    fontSize: 28,
    fontWeight: '700',
  },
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
  searchBox: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.lineSoft,
    backgroundColor: colors.canvas,
    paddingHorizontal: spacing.lg,
  },
  input: {
    flex: 1,
    color: colors.ink,
    fontSize: 16,
    fontWeight: '400',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  orgResults: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  orgResultsTitle: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '800',
  },
  count: {
    color: colors.inkMuted,
    fontSize: 13,
    fontWeight: '500',
  },
});

import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { FlashList, ListRenderItemInfo } from '@shopify/flash-list';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { ArrowLeft, Search as SearchIcon } from 'lucide-react-native';
import { Pressable } from 'react-native';
import { Screen } from '@/components/Screen';
import { OrganizationCard } from '@/components/OrganizationCard';
import { useOrganizationsQuery } from '@/api/booktrip';
import { colors, spacing } from '@/theme';
import type { ApiOrganization } from '@/api/types';
import type { RootStackParamList } from '@/navigation/types';

type Navigation = NativeStackNavigationProp<RootStackParamList>;

export function OrganizationsScreen() {
  const navigation = useNavigation<Navigation>();
  const [query, setQuery] = useState('');
  const orgsQuery = useOrganizationsQuery();

  const filtered = useMemo(() => {
    const all = orgsQuery.data ?? [];
    const needle = query.trim().toLowerCase();
    if (!needle) return all;
    return all.filter((org) =>
      [org.name, org.description].filter(Boolean).join(' ').toLowerCase().includes(needle),
    );
  }, [orgsQuery.data, query]);

  const openOrg = useCallback(
    (orgId: string) => navigation.navigate('OrganizationDetail', { orgId }),
    [navigation],
  );

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<ApiOrganization>) => (
      <View style={styles.cardSlot}>
        <OrganizationCard
          name={item.name}
          logoUrl={item.logoUrl ?? undefined}
          onPress={() => openOrg(item.id)}
        />
      </View>
    ),
    [openOrg],
  );

  const keyExtractor = useCallback((org: ApiOrganization) => org.id, []);

  const header = useMemo(
    () => (
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Pressable hitSlop={8} onPress={() => navigation.goBack()} style={styles.backBtn}>
            <ArrowLeft size={22} color={colors.ink} />
          </Pressable>
          <Text style={styles.title}>Organizations</Text>
        </View>
        <View style={styles.searchBox}>
          <SearchIcon size={18} color={colors.inkMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search organizations..."
            placeholderTextColor={colors.inkMuted}
            style={styles.input}
            returnKeyType="search"
            autoCorrect={false}
          />
        </View>
        <Text style={styles.count}>
          {filtered.length} organization{filtered.length === 1 ? '' : 's'}
        </Text>
      </View>
    ),
    [query, filtered.length, navigation],
  );

  return (
    <Screen>
      <FlashList
        data={filtered}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        estimatedItemSize={88}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <Text style={styles.empty}>No organizations found.</Text>
        }
        contentContainerStyle={styles.list}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  header: {
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.lg,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: colors.surfaceStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: colors.ink,
    fontSize: 24,
    fontWeight: '700',
  },
  searchBox: {
    minHeight: 52,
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
  count: {
    color: colors.inkMuted,
    fontSize: 13,
    fontWeight: '500',
  },
  cardSlot: {
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.sm,
  },
  empty: {
    color: colors.inkMuted,
    fontSize: 15,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xl,
  },
});

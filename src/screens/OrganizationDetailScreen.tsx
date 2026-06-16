import { useCallback } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { FlashList, ListRenderItemInfo } from '@shopify/flash-list';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ChevronLeft, Mail, Phone, ShieldCheck } from 'lucide-react-native';
import { Screen } from '@/components/Screen';
import { TourCard } from '@/components/TourCard';
import { useInterestTourIds, useOrganizationDetailQuery } from '@/api/booktrip';
import { colors, spacing } from '@/theme';
import type { RootStackParamList } from '@/navigation/types';
import type { Tour } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'OrganizationDetail'>;

export function OrganizationDetailScreen({ navigation, route }: Props) {
  const orgQuery = useOrganizationDetailQuery(route.params.orgId);
  const interestIdsQuery = useInterestTourIds();
  const org = orgQuery.data;

  const openTour = useCallback(
    (tourId: string) => navigation.navigate('TourDetail', { tourId }),
    [navigation],
  );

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

  if (orgQuery.isLoading) {
    return (
      <Screen>
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      </Screen>
    );
  }

  if (!org) {
    return (
      <Screen>
        <View style={styles.center}>
          <Text style={styles.title}>Organization not found</Text>
          <Pressable onPress={navigation.goBack} style={styles.backTextButton}>
            <Text style={styles.backText}>Go back</Text>
          </Pressable>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <FlashList
        data={org.tours}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        estimatedItemSize={360}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <Pressable hitSlop={10} onPress={navigation.goBack} style={styles.backButton}>
              <ChevronLeft size={22} color={colors.ink} />
            </Pressable>

            <View style={styles.hero}>
              <View style={styles.logo}>
                {org.logoUrl ? (
                  <Image
                    source={{ uri: org.logoUrl }}
                    style={StyleSheet.absoluteFill}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                  />
                ) : (
                  <Text style={styles.logoFallback}>
                    {org.name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()}
                  </Text>
                )}
              </View>
              <View style={styles.verifiedRow}>
                <ShieldCheck size={15} color={colors.primary} />
                <Text style={styles.verifiedText}>Verified operator</Text>
              </View>
              <Text style={styles.title}>{org.name}</Text>
              {org.description ? <Text style={styles.description}>{org.description}</Text> : null}
              <View style={styles.contactRow}>
                {org.contactPhone ? (
                  <View style={styles.contactPill}>
                    <Phone size={13} color={colors.tealDark} />
                    <Text style={styles.contactText}>{org.contactPhone}</Text>
                  </View>
                ) : null}
                {org.contactEmail ? (
                  <View style={styles.contactPill}>
                    <Mail size={13} color={colors.tealDark} />
                    <Text style={styles.contactText}>{org.contactEmail}</Text>
                  </View>
                ) : null}
              </View>
            </View>

            <Text style={styles.sectionTitle}>
              {org.tours.length} active tour{org.tours.length === 1 ? '' : 's'}
            </Text>
          </View>
        }
        ListEmptyComponent={<Text style={styles.empty}>No active tours from this operator yet.</Text>}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    padding: spacing.xl,
  },
  header: {
    gap: spacing.lg,
    marginBottom: spacing.lg,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 999,
    backgroundColor: colors.surfaceStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backTextButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 14,
    backgroundColor: colors.surfaceStrong,
  },
  backText: {
    color: colors.ink,
    fontWeight: '800',
  },
  hero: {
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
    borderRadius: 8,
    backgroundColor: colors.surfaceSoft,
    borderWidth: 1,
    borderColor: colors.lineSoft,
  },
  logo: {
    width: 86,
    height: 86,
    borderRadius: 26,
    overflow: 'hidden',
    backgroundColor: colors.surfaceStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoFallback: {
    color: colors.ink,
    fontSize: 24,
    fontWeight: '900',
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: colors.primarySoft,
  },
  verifiedText: {
    color: colors.tealDark,
    fontSize: 12,
    fontWeight: '800',
  },
  title: {
    color: colors.ink,
    fontSize: 26,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 0,
  },
  description: {
    color: colors.body,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  contactRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  contactPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    backgroundColor: colors.canvas,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  contactText: {
    color: colors.inkMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  sectionTitle: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '800',
  },
  empty: {
    color: colors.inkMuted,
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: spacing.xl,
  },
});

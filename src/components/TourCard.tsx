import { memo, useCallback } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { MapPin, UsersRound } from 'lucide-react-native';
import type { Tour } from '@/types';
import { colors, spacing } from '@/theme';
import { formatDateRange, getDurationDays } from '@/lib/tour-utils';
import { FeaturedRibbon } from './FeaturedRibbon';
import { PriceBlock } from './PriceBlock';
import { DifficultyDots } from './DifficultyDots';

interface TourCardProps {
  tour: Tour;
  index?: number;
  joined?: boolean;
  variant?: 'grid' | 'compact';
  onPress: (tourId: string) => void;
}

/**
 * Production tour card. Visual hierarchy:
 *   1. Photo with corner ribbon (featured) + discount chip overlay
 *   2. Title + sold-out / seats-left warning
 *   3. Destination · duration · date range
 *   4. Difficulty dots + length-km
 *   5. Price block (struck-through original + final + %) + interest pill
 */
export const TourCard = memo(function TourCard({
  tour,
  index = 0,
  joined = false,
  variant = 'grid',
  onPress,
}: TourCardProps) {
  const handlePress = useCallback(() => onPress(tour.id), [onPress, tour.id]);
  const isCompact = variant === 'compact';
  const days = getDurationDays(tour);
  const showSeatsWarning = tour.seatsAvailable > 0 && tour.seatsAvailable <= 5;
  const soldOut = tour.seatsAvailable === 0;

  return (
    <Animated.View
      entering={FadeInDown.delay(Math.min(index * 40, 240)).springify().damping(18)}
      style={[styles.wrap, isCompact && styles.wrapCompact]}
    >
      <View style={styles.card}>
        <Pressable
          onPress={handlePress}
          style={[styles.imageWrap, isCompact && styles.imageWrapCompact]}
        >
          {tour.media[0] && (
            <Image
              source={{ uri: tour.media[0].url }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              recyclingKey={`${tour.id}-cover`}
              cachePolicy="memory-disk"
            />
          )}

          {tour.isFeatured && (
            <FeaturedRibbon
              label={tour.featuredLabel ?? 'hot'}
              style={styles.ribbon}
            />
          )}

          {!!tour.discountPercent && tour.discountPercent > 0 && (
            <View
              style={styles.discount}
              accessibilityLabel={`${tour.discountPercent} percent off`}
            >
              <Text style={styles.discountText}>−{tour.discountPercent}%</Text>
            </View>
          )}

          {soldOut && (
            <View style={styles.soldOutOverlay}>
              <Text style={styles.soldOutText}>Sold out</Text>
            </View>
          )}
        </Pressable>

        <Pressable
          onPress={handlePress}
          style={({ pressed }) => [styles.body, pressed && styles.pressedBody]}
        >
          <View style={styles.titleRow}>
            <Text style={styles.title} numberOfLines={2}>
              {tour.title}
            </Text>
            {showSeatsWarning && (
              <Text style={styles.seatsWarn}>{tour.seatsAvailable} left</Text>
            )}
          </View>

          <View style={styles.metaRow}>
            <MapPin size={12} color={colors.inkMuted} />
            <Text style={styles.meta} numberOfLines={1}>
              {tour.destination} · {days}d · {formatDateRange(tour)}
            </Text>
          </View>

          {tour.difficulty && (
            <View style={styles.difficulty}>
              <DifficultyDots difficulty={tour.difficulty} showLabel size="sm" />
              {tour.lengthKm ? <Text style={styles.dot}>·</Text> : null}
              {tour.lengthKm ? (
                <Text style={styles.lengthKm}>{tour.lengthKm} km</Text>
              ) : null}
            </View>
          )}

          <View style={styles.footer}>
            <PriceBlock
              finalAmount={tour.finalPriceAmount}
              originalAmount={tour.originalPriceAmount}
              discountPercent={tour.discountPercent}
              currency={tour.priceCurrency}
              size={isCompact ? 'sm' : 'md'}
            />
            <View style={[styles.interest, joined && styles.joined]}>
              <UsersRound
                size={12}
                color={joined ? colors.tealDark : colors.inkMuted}
              />
              <Text style={[styles.interestText, joined && styles.joinedText]}>
                {joined ? 'Joined' : `${tour.interestedCount}`}
              </Text>
            </View>
          </View>
        </Pressable>
      </View>
    </Animated.View>
  );
});

const COMPACT_WIDTH = 280;

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.lg },
  wrapCompact: { width: COMPACT_WIDTH, marginRight: spacing.md, marginBottom: 0 },
  card: {
    overflow: 'hidden',
    borderRadius: 16,
    backgroundColor: colors.canvas,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  pressedBody: { opacity: 0.78 },
  imageWrap: {
    width: '100%',
    aspectRatio: 16 / 11,
    backgroundColor: colors.surfaceStrong,
    overflow: 'hidden',
    position: 'relative',
  },
  imageWrapCompact: { aspectRatio: 4 / 3 },
  ribbon: { position: 'absolute', top: 10, left: 10 },
  discount: {
    position: 'absolute',
    left: 10,
    bottom: 10,
    backgroundColor: colors.ink,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  discountText: {
    color: colors.paper,
    fontWeight: '800',
    fontSize: 12,
    letterSpacing: 0.3,
  },
  soldOutOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(34,34,34,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  soldOutText: {
    color: colors.paper,
    fontWeight: '700',
    fontSize: 14,
    letterSpacing: 0.5,
    backgroundColor: colors.coral,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },
  body: { padding: spacing.lg, gap: spacing.sm },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
    color: colors.ink,
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 20,
  },
  seatsWarn: { color: colors.coral, fontSize: 12, fontWeight: '700' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  meta: { flex: 1, color: colors.inkMuted, fontSize: 13 },
  difficulty: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { color: colors.lineSoft },
  lengthKm: { color: colors.inkMuted, fontSize: 12, fontWeight: '500' },
  footer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  interest: {
    minHeight: 28,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    backgroundColor: colors.surfaceStrong,
    paddingHorizontal: spacing.sm,
  },
  joined: { backgroundColor: colors.primarySoft },
  interestText: { color: colors.inkMuted, fontSize: 11, fontWeight: '600' },
  joinedText: { color: colors.tealDark },
});

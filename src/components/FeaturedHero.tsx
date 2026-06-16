import { memo, useCallback, useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewToken,
  useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import Animated, { FadeIn } from 'react-native-reanimated';
import type { Tour } from '@/types';
import { colors, spacing } from '@/theme';
import { FeaturedRibbon } from './FeaturedRibbon';

interface Props {
  tours: Tour[];
  onPress: (tourId: string) => void;
}

/**
 * Paged hero carousel. Native paging via `pagingEnabled`, single-row
 * FlatList (so we don't pay FlashList's overhead for at most 8 items).
 */
export const FeaturedHero = memo(function FeaturedHero({ tours, onPress }: Props) {
  const { width } = useWindowDimensions();
  const cardWidth = width - spacing.xl * 2;
  const [activeIndex, setActiveIndex] = useState(0);
  const visible = useRef({ active: 0 });

  const onViewable = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    const idx = viewableItems[0]?.index ?? 0;
    if (idx !== visible.current.active) {
      visible.current.active = idx;
      setActiveIndex(idx);
    }
  }).current;

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 65 }).current;

  const renderItem = useCallback(
    ({ item, index }: { item: Tour; index: number }) => (
      <HeroCard tour={item} index={index} width={cardWidth} onPress={onPress} />
    ),
    [cardWidth, onPress],
  );

  const keyExtractor = useCallback((tour: Tour) => tour.id, []);
  if (tours.length === 0) return null;

  return (
    <View style={styles.wrap}>
      <FlatList
        data={tours}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        horizontal
        pagingEnabled
        snapToInterval={cardWidth + spacing.md}
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
        onViewableItemsChanged={onViewable}
        viewabilityConfig={viewabilityConfig}
        removeClippedSubviews
      />
      <View style={styles.dots}>
        {tours.map((_, i) => (
          <View
            key={i}
            style={[styles.dot, i === activeIndex && styles.dotActive]}
          />
        ))}
      </View>
    </View>
  );
});

interface HeroCardProps {
  tour: Tour;
  index: number;
  width: number;
  onPress: (tourId: string) => void;
}

const HeroCard = memo(function HeroCard({ tour, index, width, onPress }: HeroCardProps) {
  const handle = useCallback(() => onPress(tour.id), [onPress, tour.id]);
  return (
    <Animated.View
      entering={FadeIn.delay(index * 80).duration(320)}
      style={[styles.card, { width }]}
    >
      <Pressable onPress={handle} style={styles.pressable}>
        <Image
          source={{ uri: tour.media[0]?.url }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={200}
          recyclingKey={tour.id}
          cachePolicy="memory-disk"
        />
        <View style={styles.gradient} />
        <FeaturedRibbon label={tour.featuredLabel ?? 'hot'} style={styles.ribbon} />
        <View style={styles.bottom}>
          <Text style={styles.destination}>{tour.destination}</Text>
          <Text style={styles.title} numberOfLines={2}>
            {tour.title}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
});

const HEIGHT = 240;

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.xl },
  list: { paddingHorizontal: spacing.xl, gap: spacing.md },
  card: {
    height: HEIGHT,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: colors.surfaceStrong,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  pressable: { flex: 1, position: 'relative' },
  gradient: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.18)',
  },
  ribbon: { position: 'absolute', top: 14, right: 14 },
  bottom: { position: 'absolute', left: 16, right: 16, bottom: 16 },
  destination: {
    color: colors.paper,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    opacity: 0.92,
    marginBottom: 4,
  },
  title: { color: colors.paper, fontSize: 22, fontWeight: '800', lineHeight: 26 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: spacing.md },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.lineSoft },
  dotActive: { backgroundColor: colors.primary, width: 18 },
});

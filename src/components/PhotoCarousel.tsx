import { memo, useCallback, useState } from 'react';
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { ChevronLeft, Share2 } from 'lucide-react-native';
import type { TourMedia } from '@/types';
import { colors } from '@/theme';

const AnimatedFlatList = Animated.createAnimatedComponent(FlatList<TourMedia>);

interface Props {
  media: TourMedia[];
  height?: number;
  pullY?: Animated.SharedValue<number>;
  onBack?: () => void;
  onShare?: () => void;
  onIndexChange?: (index: number) => void;
  rightOverlay?: React.ReactNode;
}

/**
 * Paged photo carousel with Reanimated worklet-driven dot indicator —
 * the dots animate while the user is dragging, not after they've let go.
 * Uses native paging + memory+disk image cache.
 */
export const PhotoCarousel = memo(function PhotoCarousel({
  media,
  height = 360,
  pullY,
  onBack,
  onShare,
  onIndexChange,
  rightOverlay,
}: Props) {
  const { width } = useWindowDimensions();
  const scrollX = useSharedValue(0);
  const [activeIndex, setActiveIndex] = useState(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollX.value = e.contentOffset.x;
    },
  });

  const stretchLayerStyle = useAnimatedStyle(() => {
    const overscroll = pullY ? Math.max(0, -pullY.value) : 0;
    return {
      height: height + overscroll,
      transform: [{ translateY: -overscroll }],
    };
  });

  const renderItem = useCallback(
    ({ item }: { item: TourMedia }) => (
      <View style={{ width, height }}>
        <Image
          source={{ uri: item.url }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={180}
          recyclingKey={item.id}
          cachePolicy="memory-disk"
        />
      </View>
    ),
    [width, height],
  );

  const keyExtractor = useCallback((m: TourMedia) => m.id, []);
  const updateActiveIndex = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const nextIndex = Math.round(event.nativeEvent.contentOffset.x / width);
      setActiveIndex(nextIndex);
      onIndexChange?.(nextIndex);
    },
    [onIndexChange, width],
  );

  return (
    <View style={[styles.wrap, { height }]}>
      <Animated.View style={[styles.stretchLayer, { height }, stretchLayerStyle]}>
        <AnimatedFlatList
          data={media}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={scrollHandler}
          onMomentumScrollEnd={updateActiveIndex}
          onScrollEndDrag={updateActiveIndex}
          scrollEventThrottle={16}
          style={StyleSheet.absoluteFill}
          removeClippedSubviews
        />

        {media.length > 1 && (
          <View style={styles.dotsRow} pointerEvents="none">
            {media.map((_, i) => (
              <Dot key={i} index={i} scrollX={scrollX} pageWidth={width} />
            ))}
          </View>
        )}

        {onBack && (
          <Pressable hitSlop={10} onPress={onBack} style={[styles.topBtn, styles.left]}>
            <ChevronLeft size={22} color={colors.ink} />
          </Pressable>
        )}
        {onShare && (
          <Pressable hitSlop={10} onPress={onShare} style={[styles.topBtn, styles.right]}>
            <Share2 size={18} color={colors.ink} />
          </Pressable>
        )}
        {rightOverlay && <View style={styles.rightOverlay}>{rightOverlay}</View>}

        <View style={styles.counter}>
          <View style={styles.counterPill}>
            <Text style={styles.counterText}>
              {Math.min(activeIndex + 1, media.length)} / {media.length}
            </Text>
          </View>
        </View>
      </Animated.View>
    </View>
  );
});

interface DotProps {
  index: number;
  scrollX: Animated.SharedValue<number>;
  pageWidth: number;
}

const Dot = memo(function Dot({ index, scrollX, pageWidth }: DotProps) {
  const style = useAnimatedStyle(() => {
    const input = [
      (index - 1) * pageWidth,
      index * pageWidth,
      (index + 1) * pageWidth,
    ];
    const width = interpolate(
      scrollX.value,
      input,
      [6, 22, 6],
      Extrapolation.CLAMP,
    );
    const opacity = interpolate(
      scrollX.value,
      input,
      [0.45, 1, 0.45],
      Extrapolation.CLAMP,
    );
    return { width, opacity };
  });
  return <Animated.View style={[styles.dot, style]} />;
});

const styles = StyleSheet.create({
  wrap: { width: '100%', backgroundColor: colors.surfaceStrong, zIndex: 1 },
  stretchLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
    backgroundColor: colors.surfaceStrong,
  },
  dotsRow: {
    position: 'absolute',
    bottom: 18,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  dot: { height: 6, borderRadius: 3, backgroundColor: '#fff' },
  topBtn: {
    position: 'absolute',
    top: 56,
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  left: { left: 16 },
  right: { right: 16 },
  rightOverlay: { position: 'absolute', top: 56, right: 64 },
  counter: {
    position: 'absolute',
    top: 56,
    alignSelf: 'center',
  },
  counterPill: {
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  counterText: { color: '#fff', fontWeight: '700', fontSize: 12 },
});

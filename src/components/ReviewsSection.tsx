import { memo, useMemo, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { ChevronRight, Star, X } from 'lucide-react-native';
import { colors, spacing } from '@/theme';
import type { TourReview } from '@/types';

interface Props {
  reviews: TourReview[];
  canReview: boolean;
  hasExistingReview: boolean;
  onWriteReview: () => void;
}

/**
 * Ecommerce-style reviews block.
 *
 * Top:    headline avg rating + per-star histogram + total count.
 * Middle: horizontal photo strip (all photos across reviews) opening a
 *         simple lightbox.
 * Body:   stacked review cards (avatar initial, name, stars, body, photos).
 *
 * Designed for the TourDetailScreen — keep the renderer dumb; the parent
 * passes `canReview` from the eligibility query and decides whether to
 * show the "Leave a review" CTA.
 */
export const ReviewsSection = memo(function ReviewsSection({
  reviews,
  canReview,
  hasExistingReview,
  onWriteReview,
}: Props) {
  const stats = useMemo(() => computeStats(reviews), [reviews]);
  const allPhotos = useMemo(
    () => reviews.flatMap((r) => r.photoUrls.map((url) => ({ url, reviewId: r.id }))),
    [reviews],
  );
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.title}>Reviews</Text>
        {reviews.length > 0 && (
          <View style={styles.headerStat}>
            <Star size={14} color={colors.gold} fill={colors.gold} strokeWidth={0} />
            <Text style={styles.headerStatText}>
              {stats.avg.toFixed(1)} · {reviews.length}
            </Text>
          </View>
        )}
      </View>

      {reviews.length > 0 ? (
        <>
          <View style={styles.summaryCard}>
            <View style={styles.summaryLeft}>
              <Text style={styles.summaryAvg}>{stats.avg.toFixed(1)}</Text>
              <View style={styles.summaryStars}>
                {[1, 2, 3, 4, 5].map((value) => {
                  const filled = value <= Math.round(stats.avg);
                  return (
                    <Star
                      key={value}
                      size={14}
                      color={filled ? colors.gold : colors.line}
                      fill={filled ? colors.gold : 'transparent'}
                      strokeWidth={1.5}
                    />
                  );
                })}
              </View>
              <Text style={styles.summaryTotal}>
                {reviews.length} review{reviews.length === 1 ? '' : 's'}
              </Text>
            </View>
            <View style={styles.histogram}>
              {[5, 4, 3, 2, 1].map((bucket) => {
                const count = stats.buckets[bucket] ?? 0;
                const pct = reviews.length === 0 ? 0 : (count / reviews.length) * 100;
                return (
                  <View key={bucket} style={styles.histRow}>
                    <Text style={styles.histBucket}>{bucket}</Text>
                    <View style={styles.histTrack}>
                      <View style={[styles.histFill, { width: `${pct}%` }]} />
                    </View>
                    <Text style={styles.histCount}>{count}</Text>
                  </View>
                );
              })}
            </View>
          </View>

          {allPhotos.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.photoStrip}
            >
              {allPhotos.map((photo, idx) => (
                <Pressable
                  key={`${photo.reviewId}-${idx}`}
                  onPress={() => setLightboxIndex(idx)}
                >
                  <Image
                    source={{ uri: photo.url }}
                    style={styles.photoThumb}
                    contentFit="cover"
                  />
                </Pressable>
              ))}
            </ScrollView>
          )}

          {reviews.slice(0, 8).map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              onTapPhoto={(url) => {
                const idx = allPhotos.findIndex((p) => p.url === url);
                setLightboxIndex(idx >= 0 ? idx : null);
              }}
            />
          ))}
        </>
      ) : (
        <View style={styles.emptyCard}>
          <Star size={28} color={colors.borderStrong} strokeWidth={1.4} />
          <Text style={styles.emptyTitle}>No reviews yet</Text>
          <Text style={styles.emptyBody}>
            Be the first to share your experience after the trip ends.
          </Text>
        </View>
      )}

      {canReview && (
        <Pressable onPress={onWriteReview} style={styles.cta}>
          <Star size={16} color={colors.tealDark} fill={colors.tealDark} strokeWidth={0} />
          <Text style={styles.ctaText}>
            {hasExistingReview ? 'Edit your review' : 'Leave a review'}
          </Text>
          <ChevronRight size={16} color={colors.tealDark} />
        </Pressable>
      )}

      <PhotoLightbox
        photos={allPhotos.map((p) => p.url)}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
      />
    </View>
  );
});

const ReviewCard = memo(function ReviewCard({
  review,
  onTapPhoto,
}: {
  review: TourReview;
  onTapPhoto: (url: string) => void;
}) {
  const initial = review.author.name.charAt(0).toUpperCase();
  const date = formatDate(review.createdAt);
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
        <View style={styles.cardHeaderText}>
          <Text style={styles.cardAuthor}>{review.author.name}</Text>
          <View style={styles.cardMetaRow}>
            <View style={styles.cardStars}>
              {[1, 2, 3, 4, 5].map((v) => {
                const filled = v <= review.rating;
                return (
                  <Star
                    key={v}
                    size={11}
                    color={filled ? colors.gold : colors.line}
                    fill={filled ? colors.gold : 'transparent'}
                    strokeWidth={1.4}
                  />
                );
              })}
            </View>
            <Text style={styles.cardDate}>· {date}</Text>
          </View>
        </View>
      </View>
      {!!review.body && <Text style={styles.cardBody}>{review.body}</Text>}
      {review.photoUrls.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.cardPhotos}
        >
          {review.photoUrls.map((url) => (
            <Pressable key={url} onPress={() => onTapPhoto(url)}>
              <Image source={{ uri: url }} style={styles.cardPhoto} contentFit="cover" />
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  );
});

function PhotoLightbox({
  photos,
  index,
  onClose,
}: {
  photos: string[];
  index: number | null;
  onClose: () => void;
}) {
  const screenWidth = Dimensions.get('window').width;
  return (
    <Modal
      visible={index !== null}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.lightbox}>
        <Pressable onPress={onClose} hitSlop={12} style={styles.lightboxClose}>
          <X size={26} color={colors.paper} />
        </Pressable>
        <FlatList
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          data={photos}
          keyExtractor={(item, i) => `${item}-${i}`}
          initialScrollIndex={index ?? 0}
          getItemLayout={(_, i) => ({
            length: screenWidth,
            offset: screenWidth * i,
            index: i,
          })}
          renderItem={({ item }) => (
            <View style={{ width: screenWidth }}>
              <Image
                source={{ uri: item }}
                style={styles.lightboxImage}
                contentFit="contain"
              />
            </View>
          )}
        />
      </View>
    </Modal>
  );
}

function computeStats(reviews: TourReview[]) {
  if (reviews.length === 0) {
    return { avg: 0, buckets: {} as Record<number, number> };
  }
  const buckets: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let sum = 0;
  for (const r of reviews) {
    sum += r.rating;
    buckets[r.rating] = (buckets[r.rating] ?? 0) + 1;
  }
  return { avg: sum / reviews.length, buckets };
}

function formatDate(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '';
  }
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  headerStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surfaceSoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  headerStatText: { color: colors.ink, fontSize: 12, fontWeight: '700' },
  summaryCard: {
    flexDirection: 'row',
    gap: spacing.lg,
    padding: spacing.lg,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.lineSoft,
    backgroundColor: colors.surfaceSoft,
  },
  summaryLeft: { alignItems: 'center', justifyContent: 'center', gap: 6, minWidth: 78 },
  summaryAvg: {
    color: colors.ink,
    fontSize: 38,
    fontWeight: '800',
    lineHeight: 42,
  },
  summaryStars: { flexDirection: 'row', gap: 2 },
  summaryTotal: { color: colors.inkMuted, fontSize: 12, fontWeight: '600' },
  histogram: { flex: 1, gap: 6, justifyContent: 'center' },
  histRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  histBucket: {
    color: colors.inkMuted,
    fontSize: 11,
    fontWeight: '700',
    width: 10,
    textAlign: 'right',
  },
  histTrack: {
    flex: 1,
    height: 6,
    borderRadius: 999,
    backgroundColor: colors.lineSoft,
    overflow: 'hidden',
  },
  histFill: { height: '100%', backgroundColor: colors.gold },
  histCount: {
    color: colors.inkMuted,
    fontSize: 11,
    fontWeight: '600',
    width: 18,
    textAlign: 'left',
  },
  photoStrip: { gap: 8, paddingVertical: spacing.xs },
  photoThumb: {
    width: 96,
    height: 96,
    borderRadius: 14,
    backgroundColor: colors.surfaceSoft,
  },
  card: {
    gap: 10,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.lineSoft,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: colors.tealDark, fontWeight: '800', fontSize: 14 },
  cardHeaderText: { gap: 2 },
  cardAuthor: { color: colors.ink, fontSize: 14, fontWeight: '700' },
  cardMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cardStars: { flexDirection: 'row', gap: 1 },
  cardDate: { color: colors.inkMuted, fontSize: 12 },
  cardBody: { color: colors.body, fontSize: 14, lineHeight: 21 },
  cardPhotos: { gap: 8 },
  cardPhoto: {
    width: 84,
    height: 84,
    borderRadius: 12,
    backgroundColor: colors.surfaceSoft,
  },
  emptyCard: {
    padding: spacing.lg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.lineSoft,
    backgroundColor: colors.surfaceSoft,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: { color: colors.ink, fontSize: 15, fontWeight: '700' },
  emptyBody: {
    color: colors.inkMuted,
    fontSize: 13,
    textAlign: 'center',
    paddingHorizontal: spacing.md,
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    marginTop: spacing.sm,
  },
  ctaText: { color: colors.tealDark, fontSize: 14, fontWeight: '800' },
  lightbox: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.96)',
    justifyContent: 'center',
  },
  lightboxClose: {
    position: 'absolute',
    top: 50,
    right: 20,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.18)',
    zIndex: 2,
  },
  lightboxImage: { flex: 1, width: '100%' },
});

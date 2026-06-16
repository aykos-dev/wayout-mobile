import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  InteractionManager,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, {
  FadeInDown,
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  UsersRound,
  XCircle,
} from 'lucide-react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { PhotoCarousel } from '@/components/PhotoCarousel';
import { FeaturedRibbon } from '@/components/FeaturedRibbon';
import { PriceBlock } from '@/components/PriceBlock';
import { DifficultyDots } from '@/components/DifficultyDots';
import { CategoryChip } from '@/components/CategoryChip';
import { OrganizationCard } from '@/components/OrganizationCard';
import { MeetingPointMap } from '@/components/MeetingPointMap';
import { ReviewsSection } from '@/components/ReviewsSection';
import {
  useCancelInterestMutation,
  useInterestTourIds,
  useReviewEligibilityQuery,
  useTourQuery,
  useTourReviewsQuery,
  useTrackViewMutation,
} from '@/api/booktrip';
import { formatDateRange, getDurationDays } from '@/lib/tour-utils';
import { colors, spacing } from '@/theme';
import type { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'TourDetail'>;
const AnimatedScrollView = Animated.createAnimatedComponent(ScrollView);
const HERO_HEIGHT = 390;

export function TourDetailScreen({ navigation, route }: Props) {
  const { width } = useWindowDimensions();
  const scrollY = useSharedValue(0);
  const tourQuery = useTourQuery(route.params.tourId);
  const interestIdsQuery = useInterestTourIds();
  const cancelInterest = useCancelInterestMutation();
  const trackView = useTrackViewMutation();
  const reviewsQuery = useTourReviewsQuery(route.params.tourId);
  const eligibilityQuery = useReviewEligibilityQuery(route.params.tourId);
  const tour = tourQuery.data;
  const joined = tour ? interestIdsQuery.data.includes(tour.id) : false;
  const [selectedDateIdx, setSelectedDateIdx] = useState(0);
  const tourDates = tour?.dates ?? (tour ? [{ departureDate: tour.departureDate, returnDate: tour.returnDate }] : []);
  const selectedDate = tourDates[selectedDateIdx] ?? tourDates[0];

  // Defer heavy below-the-fold sections (MapView, Reviews) until after the
  // navigation transition finishes so the screen opens instantly.
  const [heavyReady, setHeavyReady] = useState(false);
  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => setHeavyReady(true));
    return () => task.cancel();
  }, []);

  // One view per tour per screen-open. Detail screens get re-entered all the
  // time during browsing — without this ref we'd count a single curious user
  // as a dozen separate clicks. The ref resets on remount, which matches the
  // intuitive definition of "they opened it again."
  const trackedRef = useRef<string | null>(null);
  useEffect(() => {
    if (!tour || trackedRef.current === tour.id) return;
    trackedRef.current = tour.id;
    trackView.mutate(tour.id);
  }, [tour, trackView]);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const openJoin = useCallback(() => {
    if (tour) {
      navigation.navigate('JoinTour', {
        tourId: tour.id,
        selectedDepartureDate: selectedDate?.departureDate,
      });
    }
  }, [navigation, tour, selectedDate]);

  const withdraw = useCallback(() => {
    if (tour) void cancelInterest.mutateAsync(tour.id);
  }, [cancelInterest, tour]);

  const openSource = useCallback(() => {
    if (tour?.sourceMessageUrl) void Linking.openURL(tour.sourceMessageUrl);
  }, [tour?.sourceMessageUrl]);

  const openOrganization = useCallback(() => {
    if (tour) navigation.navigate('OrganizationDetail', { orgId: tour.orgId });
  }, [navigation, tour]);

  const openWriteReview = useCallback(() => {
    if (tour) {
      navigation.navigate('WriteReview', {
        tourId: tour.id,
        tourTitle: tour.title,
      });
    }
  }, [navigation, tour]);

  // When opened from the local "leave a review" notification, the route
  // carries `openReview: true`. Once the tour data hydrates, push the
  // WriteReview modal automatically — then clear the param via setParams
  // so navigating back to this screen doesn't re-open the modal in a loop.
  const autoOpenedRef = useRef<string | null>(null);
  useEffect(() => {
    if (!tour) return;
    if (!route.params.openReview) return;
    if (autoOpenedRef.current === tour.id) return;
    autoOpenedRef.current = tour.id;
    navigation.setParams({ openReview: false });
    openWriteReview();
  }, [navigation, openWriteReview, route.params.openReview, tour]);

  const days = useMemo(() => (tour ? getDurationDays(tour) : 0), [tour]);

  if (tourQuery.isLoading) {
    return (
      <Screen>
        <View style={styles.missing}>
          <ActivityIndicator color={colors.primary} />
        </View>
      </Screen>
    );
  }

  if (!tour) {
    return (
      <Screen>
        <View style={styles.missing}>
          <Text style={styles.title}>Tour not found</Text>
          <PrimaryButton label="Back" onPress={navigation.goBack} />
        </View>
      </Screen>
    );
  }

  const lat = tour.meetingPointLat;
  const lng = tour.meetingPointLng;

  return (
    <Screen edges={[]}>
      <AnimatedScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        bounces
        alwaysBounceVertical
      >
        <PhotoCarousel
          media={tour.media}
          height={HERO_HEIGHT}
          pullY={scrollY}
          onBack={navigation.goBack}
          rightOverlay={
            tour.isFeatured ? (
              <FeaturedRibbon label={tour.featuredLabel ?? 'hot'} />
            ) : null
          }
        />

        <Animated.View entering={FadeInDown.springify().damping(18)} style={styles.body}>
          <Svg
            height={34}
            width={width}
            viewBox={`0 0 ${width} 34`}
            style={styles.wave}
          >
            <Path
              d={`M 0,34 Q ${width / 2},0 ${width},34 L ${width},34 L 0,34 Z`}
              fill={colors.canvas}
            />
          </Svg>
          <Text style={styles.destination}>{tour.destination.toUpperCase()}</Text>
          <Text style={styles.title}>{tour.title}</Text>

          <View style={styles.metaTagsRow}>
            {tour.destinationCategories.map((cat) => (
              <CategoryChip key={cat} category={cat} size="sm" />
            ))}
            {tour.difficulty && (
              <DifficultyDots difficulty={tour.difficulty} size="sm" />
            )}
          </View>

          {tourDates.length > 1 && (
            <View style={styles.dateChips}>
              <Text style={styles.dateChipsLabel}>Choose a date</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dateChipsRow}>
                {tourDates.map((d, i) => {
                  const fmt = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' });
                  const label = fmt.format(new Date(d.departureDate));
                  const active = i === selectedDateIdx;
                  return (
                    <Pressable
                      key={i}
                      onPress={() => setSelectedDateIdx(i)}
                      style={[styles.dateChip, active && styles.dateChipActive]}
                    >
                      <Text style={[styles.dateChipText, active && styles.dateChipTextActive]}>
                        {label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          )}

          <View style={styles.keyInfo}>
            <KeyStat
              icon={<CalendarDays size={18} color={colors.tealDark} />}
              label="Dates"
              value={selectedDate ? formatDateRange({ departureDate: selectedDate.departureDate, returnDate: selectedDate.returnDate }) : formatDateRange(tour)}
            />
            <KeyStat
              icon={<Clock size={18} color={colors.tealDark} />}
              label="Duration"
              value={`${selectedDate ? getDurationDays({ departureDate: selectedDate.departureDate, returnDate: selectedDate.returnDate }) : days} day${days === 1 ? '' : 's'}`}
            />
            <KeyStat
              icon={<UsersRound size={18} color={colors.tealDark} />}
              label="Group"
              value={
                tour.seatsAvailable > 0
                  ? `${tour.seatsAvailable}/${tour.seatsTotal} seats`
                  : 'Sold out'
              }
            />
            {tour.lengthKm ? (
              <KeyStat
                icon={<MapPin size={18} color={colors.tealDark} />}
                label="Length"
                value={`${tour.lengthKm} km`}
              />
            ) : null}
          </View>

          {tour.description ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>About this tour</Text>
              <Text style={styles.description}>{tour.description}</Text>
            </View>
          ) : null}

          <View style={styles.divider} />

          {tour.itinerary && tour.itinerary.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Itinerary</Text>
              {tour.itinerary.map((day) => (
                <View key={`${tour.id}-${day.day}`} style={styles.itineraryDay}>
                  <View style={styles.itineraryPill}>
                    <Text style={styles.itineraryPillText}>Day {day.day}</Text>
                  </View>
                  <View style={styles.itineraryBody}>
                    <Text style={styles.itineraryTitle}>{day.title}</Text>
                    {!!day.body && <Text style={styles.itineraryText}>{day.body}</Text>}
                  </View>
                </View>
              ))}
            </View>
          )}

          {(tour.includes.length > 0 || tour.excludes.length > 0) && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>What's included</Text>
              {tour.includes.map((item) => (
                <View key={`inc-${item}`} style={styles.listRow}>
                  <CheckCircle2 size={16} color={colors.primary} />
                  <Text style={styles.listItem}>{item}</Text>
                </View>
              ))}
              {tour.excludes.map((item) => (
                <View key={`exc-${item}`} style={styles.listRow}>
                  <XCircle size={16} color={colors.coral} />
                  <Text style={[styles.listItem, styles.listItemMuted]}>{item}</Text>
                </View>
              ))}
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Meeting point</Text>
            {heavyReady && lat != null && lng != null ? (
              <MeetingPointMap lat={lat} lng={lng} description={tour.meetingPoint} />
            ) : (
              <View style={styles.fallbackMeeting}>
                <MapPin size={16} color={colors.inkMuted} />
                <Text style={styles.fallbackMeetingText}>{tour.meetingPoint}</Text>
              </View>
            )}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Operator</Text>
            <OrganizationCard
              name={tour.organization}
              logoUrl={tour.organizationLogo}
              onPress={openOrganization}
            />
          </View>

          {heavyReady && (
            <View style={styles.section}>
              <ReviewsSection
                reviews={reviewsQuery.data ?? []}
                canReview={eligibilityQuery.data?.canReview ?? false}
                hasExistingReview={Boolean(eligibilityQuery.data?.existingReviewId)}
                onWriteReview={openWriteReview}
              />
            </View>
          )}

          {tour.sourceMessageUrl ? (
            <PrimaryButton
              label="View original Telegram post"
              tone="secondary"
              onPress={openSource}
            />
          ) : null}
        </Animated.View>

        <View style={styles.bottomSpacer} />
      </AnimatedScrollView>

      {/* Sticky booking bar — final price + CTA */}
      <View style={styles.dock}>
        <View style={styles.dockPrice}>
          <PriceBlock
            finalAmount={tour.finalPriceAmount}
            originalAmount={tour.originalPriceAmount}
            discountPercent={tour.discountPercent}
            currency={tour.priceCurrency}
            size="md"
          />
        </View>
        {joined ? (
          <Pressable onPress={withdraw} style={[styles.cta, styles.ctaWithdraw]}>
            <Text style={styles.ctaTextDark}>Withdraw</Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={openJoin}
            disabled={tour.seatsAvailable === 0}
            style={[
              styles.cta,
              tour.seatsAvailable === 0 ? styles.ctaDisabled : styles.ctaPrimary,
            ]}
          >
            <Text style={styles.ctaText}>
              {tour.seatsAvailable > 0 ? "I'm interested" : 'Sold out'}
            </Text>
          </Pressable>
        )}
      </View>
    </Screen>
  );
}

function KeyStat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.keyStat}>
      <View style={styles.keyIcon}>{icon}</View>
      <View style={styles.keyTextWrap}>
        <Text style={styles.keyLabel}>{label}</Text>
        <Text style={styles.keyValue} numberOfLines={1}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollView: { backgroundColor: 'transparent' },
  scroll: { paddingBottom: 0 },
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
  },
  body: {
    padding: spacing.xl,
    gap: spacing.lg,
    backgroundColor: colors.canvas,
    marginTop: -1,
  },
  wave: { position: 'absolute', top: -33, left: 0 },
  destination: {
    color: colors.tealDark,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 4,
  },
  title: {
    color: colors.ink,
    fontSize: 24,
    fontWeight: '800',
    lineHeight: 30,
    letterSpacing: -0.4,
  },
  metaTagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    alignItems: 'center',
  },
  dateChips: { gap: spacing.sm },
  dateChipsLabel: { color: colors.ink, fontSize: 16, fontWeight: '700' },
  dateChipsRow: { gap: spacing.sm },
  dateChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: colors.surfaceStrong,
    borderWidth: 1,
    borderColor: colors.lineSoft,
  },
  dateChipActive: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  dateChipText: { color: colors.inkMuted, fontSize: 14, fontWeight: '600' },
  dateChipTextActive: { color: colors.tealDark },
  keyInfo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  keyStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexBasis: '47%',
    paddingVertical: 6,
  },
  keyIcon: {
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyTextWrap: { flexShrink: 1 },
  keyLabel: { color: colors.inkMuted, fontSize: 11, fontWeight: '600' },
  keyValue: { color: colors.ink, fontSize: 14, fontWeight: '700' },
  divider: { height: 1, backgroundColor: colors.lineSoft, marginVertical: spacing.sm },
  section: { gap: spacing.md },
  sectionTitle: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  description: { color: colors.body, fontSize: 15, lineHeight: 22 },
  itineraryDay: { flexDirection: 'row', gap: spacing.md, paddingVertical: 6 },
  itineraryPill: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  itineraryPillText: { color: colors.tealDark, fontWeight: '700', fontSize: 12 },
  itineraryBody: { flex: 1, gap: 4 },
  itineraryTitle: { color: colors.ink, fontSize: 15, fontWeight: '700' },
  itineraryText: { color: colors.body, fontSize: 14, lineHeight: 20 },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 2 },
  listItem: { color: colors.body, fontSize: 14, flex: 1 },
  listItemMuted: { color: colors.inkMuted, textDecorationLine: 'line-through' },
  fallbackMeeting: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: spacing.lg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.lineSoft,
    backgroundColor: colors.surfaceSoft,
  },
  fallbackMeetingText: { flex: 1, color: colors.body, fontSize: 14, lineHeight: 20 },
  bottomSpacer: { height: 100 },
  dock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    backgroundColor: colors.canvas,
    borderTopWidth: 1,
    borderTopColor: colors.lineSoft,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: -4 },
    shadowRadius: 12,
    elevation: 8,
  },
  dockPrice: { flex: 1 },
  cta: {
    height: 52,
    paddingHorizontal: 20,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 140,
  },
  ctaPrimary: { backgroundColor: colors.primary },
  ctaWithdraw: { backgroundColor: colors.surfaceStrong },
  ctaDisabled: { backgroundColor: colors.primaryDisabled },
  ctaText: { color: colors.paper, fontWeight: '700', fontSize: 16, letterSpacing: 0.2 },
  ctaTextDark: { color: colors.ink, fontWeight: '700', fontSize: 16 },
});

import { memo, useCallback, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, { FadeInDown, FadeOut, SlideInDown } from 'react-native-reanimated';
import { X } from 'lucide-react-native';
import type {
  DestinationCategory,
  TourDifficulty,
  TourDurationFilter,
  TourFilters,
  TourSort,
} from '@/types';
import { colors, spacing } from '@/theme';
import { CategoryChip } from './CategoryChip';
import { DifficultyDots } from './DifficultyDots';

const CATEGORIES: DestinationCategory[] = ['waterfall', 'peak', 'lake', 'canyon', 'cave'];
const DIFFICULTIES: TourDifficulty[] = ['easy', 'moderate', 'hard', 'extreme'];
const DURATIONS: { id: TourDurationFilter; label: string }[] = [
  { id: 'any', label: 'Any' },
  { id: 'day', label: '1 day' },
  { id: 'weekend', label: 'Weekend' },
  { id: 'week', label: '1 week+' },
];
const SORTS: { id: TourSort; label: string }[] = [
  { id: 'earliest', label: 'Earliest' },
  { id: 'lowestPrice', label: 'Cheapest' },
  { id: 'popular', label: 'Most popular' },
  { id: 'recent', label: 'Newest' },
];

interface Props {
  visible: boolean;
  initial: TourFilters;
  onApply: (filters: TourFilters) => void;
  onClose: () => void;
}

export const FilterSheet = memo(function FilterSheet({
  visible,
  initial,
  onApply,
  onClose,
}: Props) {
  const [cats, setCats] = useState<DestinationCategory[]>(initial.categories ?? []);
  const [difficulty, setDifficulty] = useState<TourDifficulty | undefined>(initial.difficulty);
  const [duration, setDuration] = useState<TourDurationFilter>(initial.duration ?? 'any');
  const [maxPrice, setMaxPrice] = useState(initial.maxPrice ? String(initial.maxPrice) : '');
  const [sort, setSort] = useState<TourSort>(initial.sort ?? 'earliest');
  const [onlyAvailable, setOnlyAvailable] = useState(!!initial.onlyAvailable);

  const toggleCategory = useCallback((c: DestinationCategory) => {
    setCats((curr) => (curr.includes(c) ? curr.filter((x) => x !== c) : [...curr, c]));
  }, []);

  const reset = useCallback(() => {
    setCats([]);
    setDifficulty(undefined);
    setDuration('any');
    setMaxPrice('');
    setSort('earliest');
    setOnlyAvailable(false);
  }, []);

  const apply = useCallback(() => {
    onApply({
      ...initial,
      categories: cats.length > 0 ? cats : undefined,
      difficulty,
      duration,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      sort,
      onlyAvailable,
    });
    onClose();
  }, [cats, difficulty, duration, maxPrice, sort, onlyAvailable, initial, onApply, onClose]);

  const activeCount = useMemo(() => {
    let n = 0;
    if (cats.length > 0) n++;
    if (difficulty) n++;
    if (duration !== 'any') n++;
    if (maxPrice) n++;
    if (sort !== 'earliest') n++;
    if (onlyAvailable) n++;
    return n;
  }, [cats, difficulty, duration, maxPrice, sort, onlyAvailable]);

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      {visible && (
        <Animated.View entering={FadeInDown.duration(150)} exiting={FadeOut.duration(120)} style={styles.backdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        </Animated.View>
      )}
      <Animated.View entering={SlideInDown.springify().damping(20)} style={styles.sheet}>
        <View style={styles.handle} />
        <View style={styles.header}>
          <Text style={styles.title}>Filters</Text>
          <Pressable hitSlop={10} onPress={onClose}>
            <X size={22} color={colors.ink} />
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <Group label="Type of trip">
            <View style={styles.row}>
              {CATEGORIES.map((c) => (
                <CategoryChip
                  key={c}
                  category={c}
                  active={cats.includes(c)}
                  onPress={toggleCategory}
                  size="md"
                />
              ))}
            </View>
          </Group>

          <Group label="Difficulty">
            <View style={styles.row}>
              {DIFFICULTIES.map((d) => (
                <Pressable
                  key={d}
                  onPress={() => setDifficulty(difficulty === d ? undefined : d)}
                  style={[styles.pill, difficulty === d && styles.pillActive]}
                >
                  <DifficultyDots difficulty={d} showLabel={false} size="md" />
                  <Text style={[styles.pillLabel, difficulty === d && styles.pillLabelActive]}>
                    {d.charAt(0).toUpperCase() + d.slice(1)}
                  </Text>
                </Pressable>
              ))}
            </View>
          </Group>

          <Group label="Duration">
            <View style={styles.row}>
              {DURATIONS.map((d) => (
                <Pressable
                  key={d.id}
                  onPress={() => setDuration(d.id)}
                  style={[styles.pill, duration === d.id && styles.pillActive]}
                >
                  <Text style={[styles.pillLabel, duration === d.id && styles.pillLabelActive]}>
                    {d.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </Group>

          <Group label="Max price (UZS)">
            <TextInput
              value={maxPrice}
              onChangeText={setMaxPrice}
              keyboardType="number-pad"
              placeholder="e.g. 800000"
              placeholderTextColor={colors.mutedSoft}
              style={styles.input}
            />
          </Group>

          <Group label="Sort by">
            <View style={styles.row}>
              {SORTS.map((s) => (
                <Pressable
                  key={s.id}
                  onPress={() => setSort(s.id)}
                  style={[styles.pill, sort === s.id && styles.pillActive]}
                >
                  <Text style={[styles.pillLabel, sort === s.id && styles.pillLabelActive]}>
                    {s.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </Group>

          <Pressable
            style={styles.availabilityRow}
            onPress={() => setOnlyAvailable((v) => !v)}
          >
            <View style={[styles.checkbox, onlyAvailable && styles.checkboxOn]}>
              {onlyAvailable && <Text style={styles.checkboxMark}>✓</Text>}
            </View>
            <Text style={styles.availabilityText}>Only show tours with open seats</Text>
          </Pressable>
        </ScrollView>
        <View style={styles.footer}>
          <Pressable onPress={reset} style={styles.resetBtn}>
            <Text style={styles.resetText}>Reset</Text>
          </Pressable>
          <Pressable onPress={apply} style={styles.applyBtn}>
            <Text style={styles.applyText}>
              Apply{activeCount > 0 ? ` · ${activeCount}` : ''}
            </Text>
          </Pressable>
        </View>
      </Animated.View>
    </Modal>
  );
});

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.group}>
      <Text style={styles.groupLabel}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.canvas,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '88%',
    paddingTop: 8,
  },
  handle: {
    alignSelf: 'center',
    width: 44,
    height: 5,
    borderRadius: 999,
    backgroundColor: colors.lineSoft,
    marginBottom: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
  },
  title: { color: colors.ink, fontSize: 18, fontWeight: '700' },
  body: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl, gap: spacing.xl },
  group: { gap: spacing.sm },
  groupLabel: { color: colors.ink, fontSize: 14, fontWeight: '700' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: colors.surfaceStrong,
  },
  pillActive: { backgroundColor: colors.primary },
  pillLabel: { color: colors.ink, fontSize: 14, fontWeight: '600' },
  pillLabelActive: { color: colors.paper },
  input: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.lineSoft,
    paddingHorizontal: 14,
    fontSize: 16,
    color: colors.ink,
  },
  availabilityRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  checkboxMark: { color: colors.paper, fontSize: 14, fontWeight: '800' },
  availabilityText: { color: colors.ink, fontSize: 14, fontWeight: '600' },
  footer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    borderTopWidth: 1,
    borderTopColor: colors.lineSoft,
  },
  resetBtn: {
    paddingHorizontal: 20,
    height: 52,
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: colors.surfaceStrong,
  },
  resetText: { color: colors.ink, fontSize: 15, fontWeight: '600' },
  applyBtn: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyText: { color: colors.paper, fontSize: 16, fontWeight: '700', letterSpacing: 0.3 },
});

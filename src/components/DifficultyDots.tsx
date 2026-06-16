import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { TourDifficulty } from '@/types';
import { colors } from '@/theme';

const LEVEL: Record<TourDifficulty, number> = {
  easy: 1,
  moderate: 2,
  hard: 3,
  extreme: 4,
};

const LABEL: Record<TourDifficulty, string> = {
  easy: 'Easy',
  moderate: 'Moderate',
  hard: 'Hard',
  extreme: 'Extreme',
};

interface Props {
  difficulty: TourDifficulty;
  /** When false, only renders dots — saves real estate on cards. */
  showLabel?: boolean;
  size?: 'sm' | 'md';
}

/**
 * Visual 1-4 dot scale. Reads faster than a paragraph and looks like a
 * "fitness level" badge — exactly what hikers expect on a trek listing.
 */
export const DifficultyDots = memo(function DifficultyDots({
  difficulty,
  showLabel = true,
  size = 'sm',
}: Props) {
  const filled = LEVEL[difficulty];
  const dotSize = size === 'md' ? 8 : 6;

  return (
    <View style={styles.row}>
      <View style={styles.dots}>
        {[1, 2, 3, 4].map((i) => (
          <View
            key={i}
            style={[
              {
                width: dotSize,
                height: dotSize,
                borderRadius: dotSize / 2,
                backgroundColor:
                  i <= filled ? colors.primary : colors.lineSoft,
              },
            ]}
          />
        ))}
      </View>
      {showLabel && (
        <Text style={[styles.label, size === 'md' && styles.labelMd]}>
          {LABEL[difficulty]}
        </Text>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dots: { flexDirection: 'row', gap: 3 },
  label: { color: colors.inkMuted, fontSize: 12, fontWeight: '500' },
  labelMd: { fontSize: 14 },
});

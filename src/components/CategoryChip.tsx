import { memo } from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import type { DestinationCategory } from '@/types';
import { colors } from '@/theme';

const ICON: Record<DestinationCategory, string> = {
  waterfall: '💦',
  peak: '⛰️',
  lake: '🏞️',
  canyon: '🏜️',
  cave: '🕳️',
};

const LABEL: Record<DestinationCategory, string> = {
  waterfall: 'Waterfall',
  peak: 'Peak',
  lake: 'Lake',
  canyon: 'Canyon',
  cave: 'Cave',
};

interface Props {
  category: DestinationCategory;
  active?: boolean;
  onPress?: (category: DestinationCategory) => void;
  size?: 'sm' | 'md';
  style?: ViewStyle;
}

export const CategoryChip = memo(function CategoryChip({
  category,
  active = false,
  onPress,
  size = 'sm',
  style,
}: Props) {
  const content = (
    <View
      style={[
        styles.wrap,
        size === 'md' && styles.wrapMd,
        active && styles.active,
        style,
      ]}
    >
      <Text style={size === 'md' ? styles.emojiMd : styles.emoji}>
        {ICON[category]}
      </Text>
      <Text
        style={[
          styles.label,
          size === 'md' && styles.labelMd,
          active && styles.labelActive,
        ]}
      >
        {LABEL[category]}
      </Text>
    </View>
  );
  if (!onPress) return content;
  return (
    <Pressable onPress={() => onPress(category)} hitSlop={6}>
      {content}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.surfaceStrong,
  },
  wrapMd: { paddingHorizontal: 14, paddingVertical: 10 },
  active: { backgroundColor: colors.primary },
  emoji: { fontSize: 13 },
  emojiMd: { fontSize: 18 },
  label: { color: colors.ink, fontSize: 12, fontWeight: '600' },
  labelMd: { fontSize: 14 },
  labelActive: { color: colors.paper },
});

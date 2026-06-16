import { memo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, spacing } from '@/theme';

type ChipProps = {
  label: string;
  active?: boolean;
  onPress?: () => void;
};

export const Chip = memo(function Chip({ label, active = false, onPress }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        active && styles.active,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.label, active && styles.activeLabel]}>{label}</Text>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  base: {
    minHeight: 38,
    justifyContent: 'center',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.lineSoft,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.canvas,
  },
  active: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  pressed: {
    opacity: 0.72,
  },
  label: {
    color: colors.inkMuted,
    fontSize: 13,
    fontWeight: '500',
  },
  activeLabel: {
    color: colors.tealDark,
  },
});

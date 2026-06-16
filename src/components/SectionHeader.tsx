import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { colors, spacing } from '@/theme';

interface Props {
  title: string;
  subtitle?: string;
  onSeeAll?: () => void;
}

export const SectionHeader = memo(function SectionHeader({
  title,
  subtitle,
  onSeeAll,
}: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.left}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {onSeeAll && (
        <Pressable hitSlop={8} onPress={onSeeAll} style={styles.cta}>
          <Text style={styles.ctaText}>See all</Text>
          <ChevronRight size={16} color={colors.tealDark} />
        </Pressable>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  left: { flex: 1 },
  title: { color: colors.ink, fontSize: 20, fontWeight: '700', letterSpacing: -0.2 },
  subtitle: { color: colors.inkMuted, fontSize: 13, marginTop: 2 },
  cta: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  ctaText: { color: colors.tealDark, fontSize: 14, fontWeight: '600' },
});

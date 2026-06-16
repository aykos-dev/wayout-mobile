import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '@/theme';

interface Props {
  finalAmount: number;
  originalAmount?: number;
  discountPercent?: number;
  currency: string;
  size?: 'sm' | 'md' | 'lg';
}

function fmt(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat('en', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${amount} ${currency}`;
  }
}

/**
 * Production price layout — final price as the loud number, struck-through
 * original on top, no `from` qualifier (the catalog is fixed-price per seat).
 */
export const PriceBlock = memo(function PriceBlock({
  finalAmount,
  originalAmount,
  discountPercent,
  currency,
  size = 'md',
}: Props) {
  const hasDiscount =
    !!originalAmount && originalAmount > finalAmount && (discountPercent ?? 0) > 0;
  const finalSize = size === 'lg' ? 24 : size === 'md' ? 18 : 16;
  const originalSize = size === 'lg' ? 14 : size === 'md' ? 12 : 11;

  return (
    <View style={styles.wrap}>
      {hasDiscount && (
        <Text
          style={[styles.original, { fontSize: originalSize }]}
          accessibilityLabel={`original ${fmt(originalAmount!, currency)}`}
        >
          {fmt(originalAmount!, currency)}
        </Text>
      )}
      <View style={styles.row}>
        <Text style={[styles.final, { fontSize: finalSize }]}>
          {fmt(finalAmount, currency)}
        </Text>
        {hasDiscount && (
          <Text
            style={[styles.percent, size === 'lg' && styles.percentLg]}
            accessibilityLabel={`${discountPercent}% off`}
          >
            −{discountPercent}%
          </Text>
        )}
      </View>
      <Text style={[styles.unit, size === 'sm' && styles.unitSm]}>
        per person
      </Text>
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { alignItems: 'flex-start' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  original: {
    color: colors.mutedSoft,
    textDecorationLine: 'line-through',
  },
  final: { color: colors.ink, fontWeight: '700' },
  percent: {
    color: colors.primary,
    fontWeight: '800',
    fontSize: 12,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
    overflow: 'hidden',
  },
  percentLg: { fontSize: 14, paddingHorizontal: 8, paddingVertical: 4 },
  unit: { color: colors.inkMuted, fontSize: 12, marginTop: 2 },
  unitSm: { fontSize: 11 },
});

import { memo, type ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { Flame, Star, TrendingUp, Sparkles, Zap } from 'lucide-react-native';
import type { FeaturedLabel } from '@/types';
import { colors } from '@/theme';

const ICONS: Record<FeaturedLabel, ReactNode> = {
  hot: <Flame size={14} color="#FF6B35" />,
  fire: <Zap size={14} color="#FFD700" />,
  editors_pick: <Star size={14} color="#FFD700" />,
  trending: <TrendingUp size={14} color={colors.primary} />,
  new: <Sparkles size={14} color="#A78BFA" />,
};

interface Props {
  label?: FeaturedLabel | null;
  style?: ViewStyle;
}

export const FeaturedRibbon = memo(function FeaturedRibbon({ label, style }: Props) {
  const icon = ICONS[label ?? 'hot'] ?? ICONS.hot;
  return (
    <View style={[styles.wrap, style]} pointerEvents="none">
      {icon}
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: {
    width: 30,
    height: 30,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(15,24,20,0.78)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.42)',
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
});

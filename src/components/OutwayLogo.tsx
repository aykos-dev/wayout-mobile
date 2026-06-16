import { memo } from 'react';
import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { colors } from '@/theme';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const appIcon = require('../../assets/app-icon.png');

interface Props {
  size?: number;
  showWordmark?: boolean;
  style?: ViewStyle;
}

export const OutwayLogo = memo(function OutwayLogo({
  size = 42,
  showWordmark = true,
  style,
}: Props) {
  return (
    <View style={[styles.wrap, style]}>
      <View style={[styles.markShell, { width: size, height: size, borderRadius: size * 0.32 }]}>
        <Image
          source={appIcon}
          style={{ width: size, height: size }}
          contentFit="cover"
          cachePolicy="memory-disk"
        />
      </View>
      {showWordmark ? (
        <View style={styles.wordmark}>
          <Text style={styles.name}>Outway</Text>
          <Text style={styles.tagline}>Nature routes</Text>
        </View>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  markShell: {
    overflow: 'hidden',
    shadowColor: '#126A4A',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4,
  },
  wordmark: {
    gap: 1,
  },
  name: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0,
  },
  tagline: {
    color: colors.tealDark,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
});

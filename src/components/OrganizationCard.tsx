import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { ChevronRight, ShieldCheck } from 'lucide-react-native';
import { colors, spacing } from '@/theme';

interface Props {
  name: string;
  logoUrl?: string;
  /** Currently shown as e.g. "12 active tours". Optional. */
  tourCount?: number;
  onPress?: () => void;
}

export const OrganizationCard = memo(function OrganizationCard({
  name,
  logoUrl,
  tourCount,
  onPress,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.wrap, pressed && styles.pressed]}
    >
      <View style={styles.avatar}>
        {logoUrl ? (
          <Image
            source={{ uri: logoUrl }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            cachePolicy="memory-disk"
          />
        ) : (
          <Text style={styles.fallback}>
            {name.split(' ').map((s) => s[0]).slice(0, 2).join('').toUpperCase()}
          </Text>
        )}
      </View>
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>{name}</Text>
        <View style={styles.row}>
          <ShieldCheck size={14} color={colors.primary} />
          <Text style={styles.verified}>Verified operator</Text>
          {tourCount !== undefined && tourCount > 0 && (
            <>
              <Text style={styles.dot}>·</Text>
              <Text style={styles.tours}>
                {tourCount} active tour{tourCount === 1 ? '' : 's'}
              </Text>
            </>
          )}
        </View>
      </View>
      {onPress && <ChevronRight size={20} color={colors.mutedSoft} />}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: 16,
    backgroundColor: colors.surfaceSoft,
    borderWidth: 1,
    borderColor: colors.lineSoft,
  },
  pressed: { opacity: 0.96, transform: [{ scale: 0.99 }] },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: colors.surfaceStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallback: { color: colors.ink, fontWeight: '700', fontSize: 16 },
  body: { flex: 1 },
  name: { color: colors.ink, fontSize: 16, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  verified: { color: colors.inkMuted, fontSize: 13, fontWeight: '500' },
  dot: { color: colors.mutedSoft, marginHorizontal: 4 },
  tours: { color: colors.inkMuted, fontSize: 13 },
});

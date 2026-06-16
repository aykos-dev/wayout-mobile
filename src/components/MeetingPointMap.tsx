import { memo, useCallback } from 'react';
import { Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { MapPin, Navigation } from 'lucide-react-native';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import { colors, spacing } from '@/theme';

interface Props {
  lat: number;
  lng: number;
  description?: string | null;
}

/**
 * Embedded meeting-point map. Read-only (no scroll/zoom) — it's a glance
 * card, not a navigation surface. Tap to open in the system maps app.
 */
export const MeetingPointMap = memo(function MeetingPointMap({
  lat,
  lng,
  description,
}: Props) {
  const open = useCallback(() => {
    const label = encodeURIComponent('Meeting point');
    const url =
      Platform.OS === 'ios'
        ? `http://maps.apple.com/?ll=${lat},${lng}&q=${label}`
        : `geo:${lat},${lng}?q=${lat},${lng}(${label})`;
    void Linking.openURL(url);
  }, [lat, lng]);

  return (
    <View style={styles.wrap}>
      <Pressable onPress={open} style={({ pressed }) => [styles.map, pressed && styles.pressed]}>
        <MapView
          provider={PROVIDER_DEFAULT}
          style={StyleSheet.absoluteFill}
          initialRegion={{
            latitude: lat,
            longitude: lng,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02,
          }}
          pointerEvents="none"
          scrollEnabled={false}
          zoomEnabled={false}
          rotateEnabled={false}
          pitchEnabled={false}
          loadingEnabled
          loadingBackgroundColor={colors.surfaceStrong}
        >
          <Marker
            coordinate={{ latitude: lat, longitude: lng }}
            pinColor={colors.primary}
          />
        </MapView>
        <View style={styles.openPill}>
          <Navigation size={12} color={colors.paper} />
          <Text style={styles.openText}>Open in Maps</Text>
        </View>
      </Pressable>
      <View style={styles.footer}>
        <MapPin size={16} color={colors.tealDark} />
        <Text style={styles.footerText} numberOfLines={2}>
          {description ?? 'Tap the map to get directions.'}
        </Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.canvas,
    borderWidth: 1,
    borderColor: colors.lineSoft,
  },
  map: { height: 180, overflow: 'hidden' },
  pressed: { opacity: 0.94 },
  openPill: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.ink,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  openText: { color: colors.paper, fontSize: 12, fontWeight: '700' },
  footer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: spacing.lg,
  },
  footerText: { flex: 1, color: colors.body, fontSize: 14, lineHeight: 20 },
});

import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Plus, Star, X } from 'lucide-react-native';
import { Screen } from '@/components/Screen';
import { PrimaryButton } from '@/components/PrimaryButton';
import { uploadReviewPhotos } from '@/lib/media-upload';
import { useSubmitReviewMutation } from '@/api/booktrip';
import { colors, spacing } from '@/theme';
import type { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'WriteReview'>;

const MAX_PHOTOS = 5;
const MIN_BODY = 4;

/**
 * Post-tour review composer.
 *
 * Contract per product spec:
 *  - Star rating (1–5) required.
 *  - Comment required (we enforce min 4 chars to match the backend DTO).
 *  - Up to 5 photos, optional. Uploaded before review submission so we
 *    only persist a successful set of URLs.
 *
 * Presentation is a full-screen modal with a sticky "Submit" CTA. Photos
 * are kept as local URIs in component state until submit — the upload
 * happens inside `onSubmit` so the user can swap them around without
 * burning bandwidth on every re-pick.
 */
export function WriteReviewScreen({ navigation, route }: Props) {
  const { tourId, tourTitle } = route.params;
  const [rating, setRating] = useState(0);
  const [body, setBody] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const submit = useSubmitReviewMutation(tourId);

  const canSubmit = useMemo(() => {
    return rating >= 1 && rating <= 5 && body.trim().length >= MIN_BODY && !submitting;
  }, [rating, body, submitting]);

  const pickPhoto = useCallback(async () => {
    if (photos.length >= MAX_PHOTOS) return;
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          'Photo access needed',
          'Enable photo library access in Settings to attach images.',
        );
        return;
      }
      // SDK 52 / expo-image-picker 16 — the string-array form is the
      // supported API; `MediaTypeOptions.Images` is deprecated and throws
      // in some matrices when the deprecation guard is strict.
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.85,
        allowsMultipleSelection: true,
        selectionLimit: MAX_PHOTOS - photos.length,
      });
      if (result.canceled) return;
      const uris = result.assets.map((a) => a.uri);
      setPhotos((prev) => [...prev, ...uris].slice(0, MAX_PHOTOS));
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Could not open the photo picker.';
      Alert.alert('Photo picker error', message);
    }
  }, [photos.length]);

  const removePhoto = useCallback((uri: string) => {
    setPhotos((prev) => prev.filter((p) => p !== uri));
  }, []);

  const onSubmit = useCallback(async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      const uploaded = photos.length > 0 ? await uploadReviewPhotos(photos) : [];
      await submit.mutateAsync({
        rating,
        body: body.trim(),
        photoUrls: uploaded,
      });
      navigation.goBack();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to submit review. Try again.';
      Alert.alert('Could not submit', message);
    } finally {
      setSubmitting(false);
    }
  }, [body, canSubmit, navigation, photos, rating, submit]);

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <View style={styles.header}>
          <Pressable onPress={navigation.goBack} hitSlop={12} style={styles.closeBtn}>
            <X size={22} color={colors.ink} />
          </Pressable>
          <Text style={styles.headerTitle}>Leave a review</Text>
          <View style={styles.closeBtn} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.subject}>{tourTitle}</Text>
          <Text style={styles.eyebrow}>How was your trip?</Text>

          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((value) => {
              const active = value <= rating;
              return (
                <Pressable
                  key={value}
                  onPress={() => setRating(value)}
                  hitSlop={6}
                  style={styles.starBtn}
                >
                  <Star
                    size={42}
                    color={active ? colors.gold : colors.line}
                    fill={active ? colors.gold : 'transparent'}
                    strokeWidth={1.5}
                  />
                </Pressable>
              );
            })}
          </View>
          <Text style={styles.ratingLabel}>{ratingLabel(rating)}</Text>

          <Text style={styles.fieldLabel}>Your review</Text>
          <TextInput
            value={body}
            onChangeText={setBody}
            placeholder="Tell other travellers what stood out — the guide, the views, the pace…"
            placeholderTextColor={colors.mutedSoft}
            multiline
            style={styles.bodyInput}
            maxLength={2000}
            textAlignVertical="top"
          />
          <Text style={styles.counter}>{body.trim().length}/2000</Text>

          <Text style={styles.fieldLabel}>Add photos</Text>
          <Text style={styles.fieldHint}>
            Optional — share up to {MAX_PHOTOS} photos from the trip.
          </Text>
          <View style={styles.photoGrid}>
            {photos.map((uri) => (
              <View key={uri} style={styles.photoTile}>
                <Image source={{ uri }} style={styles.photoImg} contentFit="cover" />
                <Pressable
                  onPress={() => removePhoto(uri)}
                  hitSlop={6}
                  style={styles.photoRemove}
                >
                  <X size={14} color={colors.paper} />
                </Pressable>
              </View>
            ))}
            {photos.length < MAX_PHOTOS && (
              <Pressable onPress={pickPhoto} style={styles.photoAdd}>
                {photos.length === 0 ? (
                  <Camera size={24} color={colors.tealDark} />
                ) : (
                  <Plus size={24} color={colors.tealDark} />
                )}
              </Pressable>
            )}
          </View>
        </ScrollView>

        <View style={styles.dock}>
          <PrimaryButton
            label={submitting ? 'Submitting…' : 'Submit review'}
            onPress={onSubmit}
            disabled={!canSubmit}
            tone="primary"
          />
          {submitting && (
            <ActivityIndicator
              color={colors.tealDark}
              style={styles.dockSpinner}
            />
          )}
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function ratingLabel(value: number) {
  switch (value) {
    case 1:
      return 'Disappointing';
    case 2:
      return 'Could be better';
    case 3:
      return 'It was OK';
    case 4:
      return 'Really good';
    case 5:
      return 'Loved it';
    default:
      return 'Tap a star to rate';
  }
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  closeBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    backgroundColor: colors.surfaceSoft,
  },
  headerTitle: { color: colors.ink, fontSize: 16, fontWeight: '700' },
  scroll: { paddingHorizontal: spacing.xl, paddingBottom: 32, gap: spacing.md },
  subject: { color: colors.ink, fontSize: 18, fontWeight: '700' },
  eyebrow: {
    color: colors.inkMuted,
    fontSize: 13,
    marginTop: -spacing.sm,
    marginBottom: spacing.sm,
  },
  starsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.md,
    paddingVertical: spacing.lg,
  },
  starBtn: { padding: 2 },
  ratingLabel: {
    color: colors.tealDark,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: -spacing.sm,
    marginBottom: spacing.md,
  },
  fieldLabel: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '700',
    marginTop: spacing.sm,
  },
  fieldHint: { color: colors.inkMuted, fontSize: 13, marginTop: -spacing.xs },
  bodyInput: {
    minHeight: 130,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.lineSoft,
    backgroundColor: colors.surfaceSoft,
    padding: spacing.md,
    color: colors.ink,
    fontSize: 15,
    lineHeight: 22,
  },
  counter: {
    color: colors.mutedSoft,
    fontSize: 12,
    textAlign: 'right',
    marginTop: -spacing.xs,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 4,
  },
  photoTile: {
    width: 92,
    height: 92,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: colors.surfaceSoft,
    position: 'relative',
  },
  photoImg: { width: '100%', height: '100%' },
  photoRemove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 999,
    backgroundColor: 'rgba(20,20,20,0.78)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoAdd: {
    width: 92,
    height: 92,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceSoft,
  },
  dock: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.lineSoft,
    backgroundColor: colors.canvas,
  },
  dockSpinner: {
    position: 'absolute',
    right: spacing.xl + spacing.lg,
    top: spacing.md + 12,
  },
});

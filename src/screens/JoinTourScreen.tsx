import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { useJoinTourMutation, useTourQuery } from '@/api/booktrip';
import { formatDateRange, formatPrice } from '@/lib/tour-utils';
import { useAuth } from '@/lib/auth';
import { scheduleReviewReminder } from '@/lib/notifications';
import { colors, spacing } from '@/theme';
import type { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'JoinTour'>;

export function JoinTourScreen({ navigation, route }: Props) {
  const profile = useAuth((state) => state.profile);
  const updateProfile = useAuth((state) => state.updateProfile);
  const tourQuery = useTourQuery(route.params.tourId);
  const joinTour = useJoinTourMutation();
  const tour = tourQuery.data;
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [error, setError] = useState('');

  const selectedDepartureDate = route.params.selectedDepartureDate;

  const confirm = useCallback(async () => {
    if (!tour) return;
    setError('');
    try {
      await updateProfile({ name: name.trim() || profile.name, phone: phone.trim() || profile.phone });
      await joinTour.mutateAsync({
        tourId: tour.id,
        selectedDepartureDate,
      });
      // Best-effort: schedule a local push so the user gets a "leave a
      // review" reminder a few hours after the trip wraps. If permission
      // wasn't granted yet, the helper no-ops — the in-app MyTours banner
      // will still surface the prompt next time they open the app.
      void scheduleReviewReminder({
        tourId: tour.id,
        tourTitle: tour.title,
        returnDateIso: tour.returnDate,
      });
      navigation.navigate('MainTabs', { screen: 'MyTours' });
    } catch {
      setError('Could not send your join request. Check the backend and try again.');
    }
  }, [joinTour, name, navigation, phone, profile.name, profile.phone, selectedDepartureDate, tour, updateProfile]);

  if (tourQuery.isLoading) {
    return (
      <Screen>
        <View style={styles.content}>
          <ActivityIndicator color={colors.primary} />
        </View>
      </Screen>
    );
  }

  if (!tour) {
    return (
      <Screen>
        <View style={styles.content}>
          <Text style={styles.title}>Tour not found</Text>
          <PrimaryButton label="Close" onPress={navigation.goBack} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.eyebrow}>Join request</Text>
        <Text style={styles.title}>{tour.title}</Text>
        <View style={styles.summary}>
          <Text style={styles.summaryText}>
            {selectedDepartureDate
              ? formatDateRange({ departureDate: selectedDepartureDate, returnDate: tour.returnDate })
              : formatDateRange(tour)}
          </Text>
          <Text style={styles.summaryText}>{formatPrice(tour)}</Text>
          <Text style={styles.summaryText}>{tour.seatsAvailable > 0 ? `${tour.seatsAvailable} seats available` : 'Waitlist available'}</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Full name</Text>
          <TextInput value={name} onChangeText={setName} style={styles.input} placeholder="Full name" />
          <Text style={styles.label}>Phone number</Text>
          <TextInput value={phone} onChangeText={setPhone} style={styles.input} placeholder="+998" keyboardType="phone-pad" />
          <Text style={styles.note}>
            We will share your contact details with platform admins for this tour request only.
          </Text>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <PrimaryButton label={joinTour.isPending ? 'Sending...' : 'Confirm interest'} onPress={confirm} disabled={!phone.trim() || joinTour.isPending} />
        <PrimaryButton label="Cancel" tone="secondary" onPress={navigation.goBack} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.xl,
    gap: spacing.lg,
  },
  eyebrow: {
    color: colors.primaryActive,
    fontSize: 12,
    fontWeight: '600',
  },
  title: {
    color: colors.ink,
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 34,
  },
  summary: {
    borderRadius: 14,
    backgroundColor: colors.primaryActive,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  summaryText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: '500',
  },
  form: {
    gap: spacing.md,
  },
  label: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '600',
  },
  input: {
    minHeight: 56,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.lineSoft,
    backgroundColor: colors.canvas,
    paddingHorizontal: spacing.lg,
    color: colors.ink,
    fontSize: 16,
    fontWeight: '400',
  },
  note: {
    color: colors.inkMuted,
    fontSize: 13,
    lineHeight: 19,
  },
  error: {
    color: colors.coral,
    fontSize: 13,
    lineHeight: 19,
  },
});

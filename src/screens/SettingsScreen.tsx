import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useAuth } from '@/lib/auth';
import { useSettings } from '@/state/settings';
import { CategoryChip } from '@/components/CategoryChip';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { colors, spacing } from '@/theme';
import type {
  DestinationCategory,
  NotificationPreferences,
} from '@/types';

const ALL_CATEGORIES: DestinationCategory[] = [
  'waterfall',
  'peak',
  'lake',
  'canyon',
  'cave',
];

const notificationLabels: Record<keyof NotificationPreferences, string> = {
  priceChanged: 'Price changed',
  seatsUpdated: 'Seats almost full or added',
  tourCancelled: 'Tour cancelled',
  savedSearchAlerts: 'Saved search alerts',
};

export function SettingsScreen() {
  const profile = useAuth((state) => state.profile);
  const updateProfile = useAuth((state) => state.updateProfile);
  const notifications = useSettings((state) => state.notifications);
  const toggleNotification = useSettings((state) => state.toggleNotification);
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [budget, setBudget] = useState(String(profile.maxBudget));
  const [selected, setSelected] = useState<DestinationCategory[]>(
    profile.preferredCategories,
  );

  const toggleCategory = useCallback((category: DestinationCategory) => {
    setSelected((current) =>
      current.includes(category)
        ? current.filter((item) => item !== category)
        : [...current, category],
    );
  }, []);

  const save = useCallback(() => {
    void updateProfile({
      name: name.trim() || profile.name,
      phone: phone.trim() || profile.phone,
      maxBudget: Number(budget) || profile.maxBudget,
      preferredCategories: selected,
    });
  }, [budget, name, phone, profile, selected, updateProfile]);

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View>
          <Text style={styles.title}>Settings</Text>
          <Text style={styles.subtitle}>
            Keep your profile, alerts, and personalization tuned.
          </Text>
        </View>

        <View style={styles.panel}>
          <Text style={styles.sectionTitle}>Profile</Text>
          <Text style={styles.label}>Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            style={styles.input}
            placeholder="Name"
          />
          <Text style={styles.label}>Phone</Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            style={styles.input}
            placeholder="+998"
            keyboardType="phone-pad"
          />
          <Text style={styles.label}>Max budget, UZS</Text>
          <TextInput
            value={budget}
            onChangeText={setBudget}
            style={styles.input}
            placeholder="800000"
            keyboardType="number-pad"
          />
          <PrimaryButton label="Save profile" onPress={save} />
        </View>

        <View style={styles.panel}>
          <Text style={styles.sectionTitle}>What do you love?</Text>
          <Text style={styles.helper}>
            We'll personalize the home feed for the types you pick. Tap to
            toggle.
          </Text>
          <View style={styles.chips}>
            {ALL_CATEGORIES.map((category) => (
              <CategoryChip
                key={category}
                category={category}
                active={selected.includes(category)}
                onPress={toggleCategory}
                size="md"
              />
            ))}
          </View>
        </View>

        <View style={styles.panel}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          {(Object.keys(notificationLabels) as (keyof NotificationPreferences)[]).map(
            (key) => (
              <View key={key} style={styles.toggleRow}>
                <Text style={styles.toggleText}>{notificationLabels[key]}</Text>
                <Switch
                  value={notifications[key]}
                  onValueChange={() => void toggleNotification(key)}
                  trackColor={{ false: colors.line, true: colors.mint }}
                  thumbColor={notifications[key] ? colors.teal : colors.inkMuted}
                />
              </View>
            ),
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  title: { color: colors.ink, fontSize: 28, fontWeight: '700' },
  subtitle: {
    color: colors.inkMuted,
    fontSize: 15,
    lineHeight: 22,
    marginTop: spacing.sm,
  },
  panel: {
    gap: spacing.md,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.lineSoft,
    backgroundColor: colors.canvas,
    padding: spacing.lg,
  },
  sectionTitle: { color: colors.ink, fontSize: 18, fontWeight: '600' },
  label: { color: colors.ink, fontSize: 13, fontWeight: '600' },
  helper: { color: colors.inkMuted, fontSize: 13, marginTop: -spacing.sm },
  input: {
    minHeight: 56,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.lineSoft,
    backgroundColor: colors.surfaceSoft,
    paddingHorizontal: spacing.lg,
    color: colors.ink,
    fontSize: 16,
    fontWeight: '400',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  toggleRow: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.lg,
  },
  toggleText: {
    flex: 1,
    color: colors.ink,
    fontSize: 15,
    fontWeight: '500',
  },
});

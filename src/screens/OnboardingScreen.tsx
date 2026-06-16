import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuth } from '@/lib/auth';
import { OutwayLogo } from '@/components/OutwayLogo';
import { CategoryChip } from '@/components/CategoryChip';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { colors, spacing } from '@/theme';
import type { RootStackParamList } from '@/navigation/types';
import type { DestinationCategory } from '@/types';

const ALL_CATEGORIES: DestinationCategory[] = [
  'waterfall',
  'peak',
  'lake',
  'canyon',
  'cave',
];

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

export function OnboardingScreen({ navigation }: Props) {
  const completeOnboarding = useAuth((state) => state.completeOnboarding);
  const [name, setName] = useState('Sardor');
  const [phone, setPhone] = useState('+998 ');
  const [budget, setBudget] = useState('1000000');
  const [selected, setSelected] = useState<DestinationCategory[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const toggleCategory = useCallback((category: DestinationCategory) => {
    setSelected((current) =>
      current.includes(category)
        ? current.filter((item) => item !== category)
        : [...current, category],
    );
  }, []);

  const submit = useCallback(async () => {
    setIsSubmitting(true);
    setError('');
    try {
      await completeOnboarding({
        name: name.trim() || 'Traveler',
        phone: phone.trim(),
        preferredCategories: selected,
        maxBudget: Number(budget) || 1_000_000,
      });
      navigation.replace('MainTabs');
    } catch {
      setError('Could not register with the backend. Check the API server and try again.');
    } finally {
      setIsSubmitting(false);
    }
  }, [budget, completeOnboarding, name, navigation, phone, selected]);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Animated.View entering={FadeInDown.springify()} style={styles.hero}>
          <OutwayLogo size={48} />
          <Text style={styles.title}>Find the trip worth packing for.</Text>
          <Text style={styles.subtitle}>
            Curated tours, live seat signals, join requests, and alerts in one fast mobile flow.
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.form}>
          <Text style={styles.label}>Name</Text>
          <TextInput value={name} onChangeText={setName} style={styles.input} placeholder="Your name" />
          <Text style={styles.label}>Phone number</Text>
          <TextInput value={phone} onChangeText={setPhone} style={styles.input} keyboardType="phone-pad" placeholder="+998" />
          <Text style={styles.label}>Preferred max price, UZS</Text>
          <TextInput value={budget} onChangeText={setBudget} style={styles.input} keyboardType="number-pad" placeholder="300" />
          <Text style={styles.label}>What do you love?</Text>
          <Text style={styles.helper}>
            Pick any that fit — we'll surface tours that match.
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
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <PrimaryButton label={isSubmitting ? 'Connecting...' : 'Start exploring'} onPress={submit} disabled={isSubmitting || phone.trim().length < 6} />
        </Animated.View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.xl,
    gap: spacing.xl,
  },
  hero: {
    paddingTop: spacing.xl,
    gap: spacing.md,
  },
  title: {
    color: colors.ink,
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 38,
  },
  subtitle: {
    color: colors.inkMuted,
    fontSize: 16,
    lineHeight: 23,
  },
  form: {
    gap: spacing.md,
  },
  label: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '600',
  },
  helper: {
    color: colors.inkMuted,
    fontSize: 13,
    marginTop: -spacing.sm,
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
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  error: {
    color: colors.coral,
    fontSize: 13,
    lineHeight: 19,
  },
});

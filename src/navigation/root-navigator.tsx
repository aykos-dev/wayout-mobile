import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Compass, Search, Settings, TicketCheck } from 'lucide-react-native';
import { colors } from '@/theme';
import { useAuth } from '@/lib/auth';
import type { MainTabParamList, RootStackParamList } from './types';
import { HomeScreen } from '@/screens/HomeScreen';
import { JoinTourScreen } from '@/screens/JoinTourScreen';
import { MyToursScreen } from '@/screens/MyToursScreen';
import { OnboardingScreen } from '@/screens/OnboardingScreen';
import { OrganizationsScreen } from '@/screens/OrganizationsScreen';
import { OrganizationDetailScreen } from '@/screens/OrganizationDetailScreen';
import { SearchScreen } from '@/screens/SearchScreen';
import { SettingsScreen } from '@/screens/SettingsScreen';
import { TourDetailScreen } from '@/screens/TourDetailScreen';
import { WriteReviewScreen } from '@/screens/WriteReviewScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<MainTabParamList>();

function MainTabs() {
  return (
    <Tabs.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.teal,
        tabBarInactiveTintColor: colors.inkMuted,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tabs.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Compass color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="Search"
        component={SearchScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Search color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="MyTours"
        component={MyToursScreen}
        options={{
          title: 'My tours',
          tabBarIcon: ({ color, size }) => <TicketCheck color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Settings color={color} size={size} />,
        }}
      />
    </Tabs.Navigator>
  );
}

export function RootNavigator() {
  const isHydrated = useAuth((state) => state.isHydrated);
  const hasCompletedOnboarding = useAuth((state) => state.hasCompletedOnboarding);

  if (!isHydrated) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.teal} />
      </View>
    );
  }

  return (
    <Stack.Navigator
      initialRouteName={hasCompletedOnboarding ? 'MainTabs' : 'Onboarding'}
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: colors.canvas },
      }}
    >
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen name="TourDetail" component={TourDetailScreen} />
      <Stack.Screen name="Organizations" component={OrganizationsScreen} />
      <Stack.Screen name="OrganizationDetail" component={OrganizationDetailScreen} />
      <Stack.Screen name="JoinTour" component={JoinTourScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen
        name="WriteReview"
        component={WriteReviewScreen}
        options={{ presentation: 'modal' }}
      />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.canvas,
  },
  tabBar: {
    height: 68,
    paddingTop: 8,
    paddingBottom: 18,
    borderTopColor: colors.lineSoft,
    backgroundColor: colors.canvas,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
});

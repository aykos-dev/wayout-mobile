import type { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
  Onboarding: undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  TourDetail: { tourId: string; openReview?: boolean };
  Organizations: undefined;
  OrganizationDetail: { orgId: string };
  JoinTour: { tourId: string; selectedDepartureDate?: string };
  WriteReview: { tourId: string; tourTitle: string };
};

export type MainTabParamList = {
  Home: undefined;
  Search: undefined;
  MyTours: undefined;
  Settings: undefined;
};

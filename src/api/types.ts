import type { TourSort } from '@/types';

export type ApiTourStatus = 'draft' | 'pending_review' | 'published' | 'sold_out' | 'cancelled' | 'archived';

export type ApiItineraryDay = {
  day: number;
  title: string;
  body: string;
};

export type ApiTour = {
  id: string;
  slug: string;
  orgId: string;
  channelId: string | null;
  title: string;
  descriptionMd: string | null;
  destination: string | null;
  locationTags: string[] | null;
  departureDate: string;
  returnDate: string;
  departureTz: string;
  priceAmount: string;
  discountAmount: string;
  finalPriceAmount: string;
  priceCurrency: string;
  seatsTotal: number;
  seatsAvailable: number;
  meetingPointDescription: string | null;
  meetingPointLat: string | null;
  meetingPointLng: string | null;
  destinationCategories: string[] | null;
  difficulty: 'easy' | 'moderate' | 'hard' | 'extreme' | null;
  lengthKm: string | null;
  includes: string[] | null;
  excludes: string[] | null;
  contactInfo: string | null;
  sourceMsgUrl: string | null;
  mediaUrls: string[] | null;
  itinerary: ApiItineraryDay[] | null;
  dates: { departureDate: string; returnDate: string }[] | null;
  status: ApiTourStatus;
  isFeatured?: boolean;
  featuredLabel?: 'hot' | 'fire' | 'editors_pick' | 'trending' | 'new' | null;
  viewCount?: number;
  createdAt: string;
  updatedAt?: string;
};

export type ApiTourReview = {
  id: string;
  rating: number;
  body: string | null;
  photoUrls: string[];
  createdAt: string;
  author: { name: string };
};

export type ApiReviewEligibility = {
  canReview: boolean;
  finished: boolean;
  hasJoined: boolean;
  existingReviewId: string | null;
};

export type ApiMediaUploadResponse = {
  url: string;
  filename: string;
  size: number;
  mime: string;
};

export type FeaturedLabel = 'hot' | 'fire' | 'editors_pick' | 'trending' | 'new';

export type ApiOrganization = {
  id: string;
  name: string;
  description?: string | null;
  logoUrl?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  isActive?: boolean;
};

export type ApiOrganizationDetail = ApiOrganization & {
  tours: ApiTour[];
};

export type ApiListResponse<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
};

export type ApiUser = {
  id: string;
  fullName: string | null;
  phone: string | null;
  email: string | null;
  avatarUrl?: string | null;
  preferredDestinations?: string[] | null;
  preferredPriceMax?: string | null;
};

export type ApiAuthResponse = {
  accessToken: string;
  user: ApiUser;
};

export type ApiJoinInterest = {
  id: string;
  status: 'pending' | 'cancelled';
  createdAt: string;
  cancelledAt: string | null;
  tour: ApiTour;
};

export type ApiPublicTourParams = {
  orgId?: string;
  destination?: string;
  dateFrom?: string;
  dateTo?: string;
  priceMin?: number;
  priceMax?: number;
  categories?: string[];
  difficulty?: string;
  durationMax?: number;
  durationMin?: number;
  sort?: 'departure_asc' | 'price_asc' | 'created_desc' | 'popular';
  q?: string;
  page?: number;
  limit?: number;
};

export type MobileTourFilterInput = {
  query?: string;
  destination?: string;
  maxPrice?: number;
  duration?: 'any' | 'day' | 'weekend' | 'week';
  sort?: TourSort;
};

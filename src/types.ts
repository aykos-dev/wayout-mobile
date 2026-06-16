export type TourStatus = 'published' | 'sold_out' | 'cancelled';

export type TourDurationFilter = 'any' | 'day' | 'weekend' | 'week';

export type TourSort = 'earliest' | 'lowestPrice' | 'recent' | 'popular';

export type DestinationCategory =
  | 'waterfall'
  | 'peak'
  | 'lake'
  | 'canyon'
  | 'cave';

export type TourDifficulty = 'easy' | 'moderate' | 'hard' | 'extreme';

export type FeaturedLabel =
  | 'hot'
  | 'fire'
  | 'editors_pick'
  | 'trending'
  | 'new';

export type Tour = {
  id: string;
  slug: string;
  orgId: string;
  title: string;
  description: string;
  organization: string;
  organizationLogo: string;
  destination: string;
  locationTags: string[];
  destinationCategories: DestinationCategory[];
  departureDate: string;
  returnDate: string;
  finalPriceAmount: number;
  originalPriceAmount?: number;
  discountAmount?: number;
  discountPercent?: number;
  priceCurrency: string;
  seatsAvailable: number;
  seatsTotal: number;
  interestedCount: number;
  sourceMessageUrl?: string;
  meetingPoint: string;
  meetingPointLat?: number | null;
  meetingPointLng?: number | null;
  includes: string[];
  excludes: string[];
  contactInfo: string;
  media: TourMedia[];
  status: TourStatus;
  createdAt: string;
  difficulty?: TourDifficulty | null;
  lengthKm?: number | null;
  itinerary?: ItineraryDay[];
  dates?: { departureDate: string; returnDate: string }[];
  isFeatured?: boolean;
  featuredLabel?: FeaturedLabel | null;
};

export type ItineraryDay = {
  day: number;
  title: string;
  body: string;
};

export type JoinInterest = {
  id: string;
  status: 'pending' | 'cancelled';
  createdAt: string;
  cancelledAt: string | null;
  tour: Tour;
};

export type TourMedia = {
  id: string;
  url: string;
  blurhash?: string;
  width: number;
  height: number;
};

export type TourFilters = {
  query?: string;
  destination?: string;
  onlyAvailable?: boolean;
  maxPrice?: number;
  duration?: TourDurationFilter;
  categories?: DestinationCategory[];
  difficulty?: TourDifficulty;
  sort?: TourSort;
};

export type TravelerProfile = {
  id?: string;
  name: string;
  phone: string;
  email?: string | null;
  photoUrl?: string;
  /**
   * Stored under the legacy `preferred_destinations` column but with
   * controlled-vocabulary category codes — so the server can do a simple
   * array-overlap match in the recommendation query.
   */
  preferredCategories: DestinationCategory[];
  maxBudget: number;
};

export type NotificationPreferences = {
  priceChanged: boolean;
  seatsUpdated: boolean;
  tourCancelled: boolean;
  savedSearchAlerts: boolean;
};

export type TourReview = {
  id: string;
  rating: number;
  body: string | null;
  photoUrls: string[];
  createdAt: string;
  author: { name: string };
};

export type ReviewEligibility = {
  canReview: boolean;
  finished: boolean;
  hasJoined: boolean;
  existingReviewId: string | null;
};

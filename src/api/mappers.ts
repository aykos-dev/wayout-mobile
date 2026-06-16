import type {
  DestinationCategory,
  JoinInterest,
  Tour,
  TourFilters,
  TourSort,
  TravelerProfile,
} from '@/types';
import type {
  ApiJoinInterest,
  ApiOrganization,
  ApiPublicTourParams,
  ApiTour,
  ApiUser,
  MobileTourFilterInput,
} from './types';

const fallbackImage = 'https://picsum.photos/seed/outway-fallback/1600/1067';
const fallbackLogo = 'https://picsum.photos/seed/outway-logo/400/400';

export function stripMarkdown(value: string | null | undefined): string {
  if (!value) return '';
  return value
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/\[(.*?)\]\(.*?\)/g, '$1')
    .trim();
}

function toNumber(value: string | number | null | undefined): number {
  if (value === null || value === undefined) return 0;
  const number = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(number) ? number : 0;
}

function orgFallback(orgId: string): ApiOrganization {
  return {
    id: orgId,
    name: 'Outway operator',
    logoUrl: fallbackLogo,
  };
}

const VALID_CATEGORIES: DestinationCategory[] = [
  'waterfall',
  'peak',
  'lake',
  'canyon',
  'cave',
];

function asCategories(values: string[] | null | undefined): DestinationCategory[] {
  if (!values) return [];
  return values.filter((v): v is DestinationCategory =>
    (VALID_CATEGORIES as string[]).includes(v),
  );
}

function asCoord(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

export function mapApiTour(raw: ApiTour, organization?: ApiOrganization): Tour {
  const org = organization ?? orgFallback(raw.orgId);
  const mediaUrls = raw.mediaUrls && raw.mediaUrls.length > 0 ? raw.mediaUrls : [fallbackImage];
  const finalPriceAmount = toNumber(raw.finalPriceAmount);
  const originalPriceAmount = toNumber(raw.priceAmount);
  const discountAmount = toNumber(raw.discountAmount);
  const discountPercent =
    originalPriceAmount > 0 && discountAmount > 0
      ? Math.round((discountAmount / originalPriceAmount) * 100)
      : 0;

  return {
    id: raw.id,
    slug: raw.slug,
    orgId: raw.orgId,
    title: raw.title,
    description: stripMarkdown(raw.descriptionMd),
    organization: org.name,
    organizationLogo: org.logoUrl ?? fallbackLogo,
    destination: raw.destination ?? 'Destination',
    locationTags: raw.locationTags ?? [],
    destinationCategories: asCategories(raw.destinationCategories),
    departureDate: raw.departureDate,
    returnDate: raw.returnDate,
    finalPriceAmount,
    originalPriceAmount,
    discountAmount,
    discountPercent,
    priceCurrency: raw.priceCurrency.trim(),
    seatsAvailable: raw.seatsAvailable,
    seatsTotal: raw.seatsTotal,
    interestedCount: 0,
    sourceMessageUrl: raw.sourceMsgUrl ?? undefined,
    meetingPoint: raw.meetingPointDescription ?? 'Meeting point will be confirmed',
    meetingPointLat: asCoord(raw.meetingPointLat),
    meetingPointLng: asCoord(raw.meetingPointLng),
    includes: raw.includes ?? [],
    excludes: raw.excludes ?? [],
    contactInfo: raw.contactInfo ?? org.contactPhone ?? '',
    media: mediaUrls.map((url, index) => ({
      id: `${raw.id}-media-${index}`,
      url,
      width: 1600,
      height: 1067,
    })),
    status: raw.status === 'sold_out' || raw.status === 'cancelled' ? raw.status : 'published',
    createdAt: raw.createdAt,
    difficulty: raw.difficulty,
    lengthKm: raw.lengthKm ? toNumber(raw.lengthKm) : null,
    itinerary: raw.itinerary ?? [],
    dates: raw.dates ?? [{ departureDate: raw.departureDate, returnDate: raw.returnDate }],
    isFeatured: !!raw.isFeatured,
    featuredLabel: raw.featuredLabel ?? null,
  };
}

export function mapApiUser(user: ApiUser, fallback?: TravelerProfile): TravelerProfile {
  return {
    id: user.id,
    name: user.fullName ?? fallback?.name ?? '',
    phone: user.phone ?? fallback?.phone ?? '',
    email: user.email ?? fallback?.email ?? null,
    photoUrl: user.avatarUrl ?? fallback?.photoUrl,
    preferredCategories: asCategories(
      user.preferredDestinations ?? (fallback?.preferredCategories as string[] | undefined),
    ),
    maxBudget: user.preferredPriceMax
      ? toNumber(user.preferredPriceMax)
      : fallback?.maxBudget ?? 1_000_000,
  };
}

export function mapApiInterest(row: ApiJoinInterest, organizations: Map<string, ApiOrganization>): JoinInterest {
  return {
    id: row.id,
    status: row.status,
    createdAt: row.createdAt,
    cancelledAt: row.cancelledAt,
    tour: mapApiTour(row.tour, organizations.get(row.tour.orgId)),
  };
}

export function mapPublicSort(sort: TourSort | undefined): ApiPublicTourParams['sort'] {
  if (sort === 'lowestPrice') return 'price_asc';
  if (sort === 'recent') return 'created_desc';
  if (sort === 'popular') return 'popular';
  return 'departure_asc';
}

export function toPublicTourParams(filters: TourFilters | MobileTourFilterInput, page = 1, limit = 30): ApiPublicTourParams {
  const params: ApiPublicTourParams = {
    sort: mapPublicSort(filters.sort),
    page,
    limit,
  };

  if (filters.query?.trim()) params.q = filters.query.trim();
  if (filters.destination?.trim()) params.destination = filters.destination.trim();
  if (filters.maxPrice && filters.maxPrice > 0) params.priceMax = filters.maxPrice;
  if (filters.duration === 'day') params.durationMax = 1;
  if (filters.duration === 'weekend') params.durationMax = 4;
  if (filters.duration === 'week') params.durationMin = 5;
  if ('categories' in filters && filters.categories && filters.categories.length > 0) {
    params.categories = filters.categories;
  }
  if ('difficulty' in filters && filters.difficulty) {
    params.difficulty = filters.difficulty;
  }

  return params;
}

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { JoinInterest, ReviewEligibility, Tour, TourFilters, TourReview } from '@/types';
import { useAuth } from '@/lib/auth';
import { apiRequest, publicTourQueryKey } from './client';
import { mapApiInterest, mapApiTour, toPublicTourParams } from './mappers';
import type {
  ApiJoinInterest,
  ApiListResponse,
  ApiOrganization,
  ApiOrganizationDetail,
  ApiReviewEligibility,
  ApiTour,
  ApiTourReview,
} from './types';
import { quickRegister } from './auth';

export { quickRegister };

const organizationsKey = ['organizations'] as const;
const myInterestsKey = ['me', 'interests'] as const;
const meKey = ['auth', 'me'] as const;

function organizationMap(orgs: ApiOrganization[]) {
  return new Map(orgs.map((org) => [org.id, org]));
}

export function useOrganizationsQuery() {
  return useQuery({
    queryKey: organizationsKey,
    queryFn: () => apiRequest<ApiOrganization[]>('/organizations'),
    staleTime: 10 * 60_000,
  });
}

export function useToursQuery(filters: TourFilters) {
  const params = toPublicTourParams(filters);
  const orgsQuery = useOrganizationsQuery();

  return useQuery({
    queryKey: publicTourQueryKey(params),
    enabled: orgsQuery.isSuccess,
    queryFn: async () => {
      const response = await apiRequest<ApiListResponse<ApiTour>>('/tours', { query: params });
      const orgs = organizationMap(orgsQuery.data ?? []);
      let items = response.items.map((tour) => mapApiTour(tour, orgs.get(tour.orgId)));
      if (filters.onlyAvailable) items = items.filter((tour) => tour.seatsAvailable > 0);
      return {
        ...response,
        items,
      };
    },
  });
}

export function useTourQuery(tourId?: string) {
  const orgsQuery = useOrganizationsQuery();

  return useQuery({
    queryKey: ['tour', tourId],
    enabled: Boolean(tourId) && orgsQuery.isSuccess,
    queryFn: async (): Promise<Tour> => {
      const raw = await apiRequest<ApiTour>(`/tours/${tourId}`);
      const orgs = organizationMap(orgsQuery.data ?? []);
      return mapApiTour(raw, orgs.get(raw.orgId));
    },
  });
}

export function useMeQuery() {
  const token = useAuth((state) => state.accessToken);
  return useQuery({
    queryKey: meKey,
    enabled: Boolean(token),
    queryFn: () => apiRequest('/auth/me', { token }),
  });
}

export function useMyInterestsQuery() {
  const token = useAuth((state) => state.accessToken);
  const orgsQuery = useOrganizationsQuery();

  return useQuery({
    queryKey: myInterestsKey,
    enabled: Boolean(token) && orgsQuery.isSuccess,
    queryFn: async (): Promise<JoinInterest[]> => {
      const response = await apiRequest<ApiJoinInterest[]>('/users/me/interests', { token });
      const orgs = organizationMap(orgsQuery.data ?? []);
      return response.map((row) => mapApiInterest(row, orgs));
    },
  });
}

export function useJoinTourMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      tourId,
      selectedDepartureDate,
    }: {
      tourId: string;
      selectedDepartureDate?: string;
    }) =>
      apiRequest(`/tours/${tourId}/interest`, {
        method: 'POST',
        token: useAuth.getState().accessToken,
        body: selectedDepartureDate ? { selectedDepartureDate } : undefined,
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: myInterestsKey }),
        queryClient.invalidateQueries({ queryKey: ['tours'] }),
      ]);
    },
  });
}

export function useCancelInterestMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (tourId: string) =>
      apiRequest(`/tours/${tourId}/interest`, {
        method: 'DELETE',
        token: useAuth.getState().accessToken,
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: myInterestsKey }),
        queryClient.invalidateQueries({ queryKey: ['tours'] }),
      ]);
    },
  });
}

export function useInterestTourIds() {
  const interests = useMyInterestsQuery();
  return {
    ...interests,
    data: interests.data?.filter((row) => row.status === 'pending').map((row) => row.tour.id) ?? [],
  };
}

// --- Curated discovery hooks ------------------------------------------------

const FEATURED_LIMIT = 8;
const WEEKEND_LIMIT = 12;
const FORYOU_LIMIT = 12;

export function useFeaturedToursQuery() {
  const orgsQuery = useOrganizationsQuery();
  return useQuery({
    queryKey: ['tours', 'featured', FEATURED_LIMIT] as const,
    enabled: orgsQuery.isSuccess,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const rows = await apiRequest<ApiTour[]>('/tours/featured', {
        query: { limit: FEATURED_LIMIT },
      });
      const orgs = organizationMap(orgsQuery.data ?? []);
      return rows.map((t) => mapApiTour(t, orgs.get(t.orgId)));
    },
  });
}

export function useWeekendToursQuery(days = 7) {
  const orgsQuery = useOrganizationsQuery();
  return useQuery({
    queryKey: ['tours', 'this-weekend', days] as const,
    enabled: orgsQuery.isSuccess,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const rows = await apiRequest<ApiTour[]>('/tours/this-weekend', {
        query: { days, limit: WEEKEND_LIMIT },
      });
      const orgs = organizationMap(orgsQuery.data ?? []);
      return rows.map((t) => mapApiTour(t, orgs.get(t.orgId)));
    },
  });
}

export function useForYouToursQuery(categories: string[]) {
  const orgsQuery = useOrganizationsQuery();
  const key = categories.slice().sort().join(',') || 'popular';
  return useQuery({
    queryKey: ['tours', 'for-you', key] as const,
    enabled: orgsQuery.isSuccess,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const query: Record<string, string | number> = { limit: FORYOU_LIMIT };
      if (categories.length > 0) query.categories = categories.join(',');
      const rows = await apiRequest<ApiTour[]>('/tours/for-you', { query });
      const orgs = organizationMap(orgsQuery.data ?? []);
      return rows.map((t) => mapApiTour(t, orgs.get(t.orgId)));
    },
  });
}

export function useOrganizationQuery(orgId: string | undefined) {
  const orgsQuery = useOrganizationsQuery();
  return useQuery({
    queryKey: ['organization', orgId] as const,
    enabled: Boolean(orgId) && orgsQuery.isSuccess,
    queryFn: async () => {
      const orgs = organizationMap(orgsQuery.data ?? []);
      const cached = orgs.get(orgId!);
      if (cached) return cached;
      return apiRequest<ApiOrganization>(`/organizations/${orgId}`);
    },
  });
}

// --- View tracking ----------------------------------------------------------

/**
 * Fire-and-forget mutation that bumps view_count on the server. We don't
 * invalidate any cache — the value only feeds the popular sort, and the home
 * feeds are already on a 5-minute stale window. Errors are swallowed: a
 * tracking failure must never block the user's flow.
 */
export function useTrackViewMutation() {
  return useMutation({
    mutationFn: async (tourId: string) => {
      try {
        await apiRequest(`/tours/${tourId}/view`, { method: 'POST' });
      } catch {
        // Tracking is best-effort. A flaky network is not a user error.
      }
    },
  });
}

// --- Reviews ----------------------------------------------------------------

const tourReviewsKey = (tourId: string) => ['tour-reviews', tourId] as const;
const reviewEligibilityKey = (tourId: string) =>
  ['review-eligibility', tourId] as const;

export function useTourReviewsQuery(tourId: string | undefined) {
  return useQuery({
    queryKey: tourReviewsKey(tourId ?? ''),
    enabled: Boolean(tourId),
    queryFn: async (): Promise<TourReview[]> => {
      const rows = await apiRequest<ApiTourReview[]>(`/tours/${tourId}/reviews`);
      return rows.map((r) => ({
        id: r.id,
        rating: r.rating,
        body: r.body,
        photoUrls: r.photoUrls ?? [],
        createdAt: r.createdAt,
        author: r.author,
      }));
    },
    staleTime: 60_000,
  });
}

export function useReviewEligibilityQuery(tourId: string | undefined) {
  const token = useAuth((state) => state.accessToken);
  return useQuery({
    queryKey: reviewEligibilityKey(tourId ?? ''),
    enabled: Boolean(tourId) && Boolean(token),
    queryFn: async (): Promise<ReviewEligibility> =>
      apiRequest<ApiReviewEligibility>(`/tours/${tourId}/review/eligibility`, {
        token,
      }),
    staleTime: 30_000,
  });
}

export function useSubmitReviewMutation(tourId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { rating: number; body: string; photoUrls: string[] }) =>
      apiRequest(`/tours/${tourId}/review`, {
        method: 'POST',
        token: useAuth.getState().accessToken,
        body: {
          rating: input.rating,
          body: input.body,
          photoUrls: input.photoUrls.length > 0 ? input.photoUrls : undefined,
        },
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: tourReviewsKey(tourId) }),
        queryClient.invalidateQueries({ queryKey: reviewEligibilityKey(tourId) }),
      ]);
    },
  });
}

export function useOrganizationDetailQuery(orgId: string | undefined) {
  return useQuery({
    queryKey: ['organization-detail', orgId] as const,
    enabled: Boolean(orgId),
    queryFn: async () => {
      const detail = await apiRequest<ApiOrganizationDetail>(`/organizations/${orgId}`);
      return {
        ...detail,
        tours: detail.tours.map((tour) => mapApiTour(tour, detail)),
      };
    },
  });
}

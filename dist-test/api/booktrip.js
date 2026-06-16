"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useOrganizationDetailQuery = exports.useOrganizationQuery = exports.useForYouToursQuery = exports.useWeekendToursQuery = exports.useFeaturedToursQuery = exports.useInterestTourIds = exports.useCancelInterestMutation = exports.useJoinTourMutation = exports.useMyInterestsQuery = exports.useMeQuery = exports.useTourQuery = exports.useToursQuery = exports.useOrganizationsQuery = exports.quickRegister = void 0;
const react_query_1 = require("@tanstack/react-query");
const auth_1 = require("@/lib/auth");
const client_1 = require("./client");
const mappers_1 = require("./mappers");
const auth_2 = require("./auth");
Object.defineProperty(exports, "quickRegister", { enumerable: true, get: function () { return auth_2.quickRegister; } });
const organizationsKey = ['organizations'];
const myInterestsKey = ['me', 'interests'];
const meKey = ['auth', 'me'];
function organizationMap(orgs) {
    return new Map(orgs.map((org) => [org.id, org]));
}
function useOrganizationsQuery() {
    return (0, react_query_1.useQuery)({
        queryKey: organizationsKey,
        queryFn: () => (0, client_1.apiRequest)('/organizations'),
        staleTime: 10 * 60000,
    });
}
exports.useOrganizationsQuery = useOrganizationsQuery;
function useToursQuery(filters) {
    const params = (0, mappers_1.toPublicTourParams)(filters);
    const orgsQuery = useOrganizationsQuery();
    return (0, react_query_1.useQuery)({
        queryKey: (0, client_1.publicTourQueryKey)(params),
        enabled: orgsQuery.isSuccess,
        queryFn: async () => {
            const response = await (0, client_1.apiRequest)('/tours', { query: params });
            const orgs = organizationMap(orgsQuery.data ?? []);
            let items = response.items.map((tour) => (0, mappers_1.mapApiTour)(tour, orgs.get(tour.orgId)));
            if (filters.onlyAvailable)
                items = items.filter((tour) => tour.seatsAvailable > 0);
            return {
                ...response,
                items,
            };
        },
    });
}
exports.useToursQuery = useToursQuery;
function useTourQuery(tourId) {
    const orgsQuery = useOrganizationsQuery();
    return (0, react_query_1.useQuery)({
        queryKey: ['tour', tourId],
        enabled: Boolean(tourId) && orgsQuery.isSuccess,
        queryFn: async () => {
            const raw = await (0, client_1.apiRequest)(`/tours/${tourId}`);
            const orgs = organizationMap(orgsQuery.data ?? []);
            return (0, mappers_1.mapApiTour)(raw, orgs.get(raw.orgId));
        },
    });
}
exports.useTourQuery = useTourQuery;
function useMeQuery() {
    const token = (0, auth_1.useAuth)((state) => state.accessToken);
    return (0, react_query_1.useQuery)({
        queryKey: meKey,
        enabled: Boolean(token),
        queryFn: () => (0, client_1.apiRequest)('/auth/me', { token }),
    });
}
exports.useMeQuery = useMeQuery;
function useMyInterestsQuery() {
    const token = (0, auth_1.useAuth)((state) => state.accessToken);
    const orgsQuery = useOrganizationsQuery();
    return (0, react_query_1.useQuery)({
        queryKey: myInterestsKey,
        enabled: Boolean(token) && orgsQuery.isSuccess,
        queryFn: async () => {
            const response = await (0, client_1.apiRequest)('/users/me/interests', { token });
            const orgs = organizationMap(orgsQuery.data ?? []);
            return response.map((row) => (0, mappers_1.mapApiInterest)(row, orgs));
        },
    });
}
exports.useMyInterestsQuery = useMyInterestsQuery;
function useJoinTourMutation() {
    const queryClient = (0, react_query_1.useQueryClient)();
    return (0, react_query_1.useMutation)({
        mutationFn: (tourId) => (0, client_1.apiRequest)(`/tours/${tourId}/interest`, {
            method: 'POST',
            token: auth_1.useAuth.getState().accessToken,
        }),
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: myInterestsKey }),
                queryClient.invalidateQueries({ queryKey: ['tours'] }),
            ]);
        },
    });
}
exports.useJoinTourMutation = useJoinTourMutation;
function useCancelInterestMutation() {
    const queryClient = (0, react_query_1.useQueryClient)();
    return (0, react_query_1.useMutation)({
        mutationFn: (tourId) => (0, client_1.apiRequest)(`/tours/${tourId}/interest`, {
            method: 'DELETE',
            token: auth_1.useAuth.getState().accessToken,
        }),
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: myInterestsKey }),
                queryClient.invalidateQueries({ queryKey: ['tours'] }),
            ]);
        },
    });
}
exports.useCancelInterestMutation = useCancelInterestMutation;
function useInterestTourIds() {
    const interests = useMyInterestsQuery();
    return {
        ...interests,
        data: interests.data?.filter((row) => row.status === 'pending').map((row) => row.tour.id) ?? [],
    };
}
exports.useInterestTourIds = useInterestTourIds;
// --- Curated discovery hooks ------------------------------------------------
const FEATURED_LIMIT = 8;
const WEEKEND_LIMIT = 12;
const FORYOU_LIMIT = 12;
function useFeaturedToursQuery() {
    const orgsQuery = useOrganizationsQuery();
    return (0, react_query_1.useQuery)({
        queryKey: ['tours', 'featured', FEATURED_LIMIT],
        enabled: orgsQuery.isSuccess,
        staleTime: 5 * 60000,
        queryFn: async () => {
            const rows = await (0, client_1.apiRequest)('/tours/featured', {
                query: { limit: FEATURED_LIMIT },
            });
            const orgs = organizationMap(orgsQuery.data ?? []);
            return rows.map((t) => (0, mappers_1.mapApiTour)(t, orgs.get(t.orgId)));
        },
    });
}
exports.useFeaturedToursQuery = useFeaturedToursQuery;
function useWeekendToursQuery(days = 7) {
    const orgsQuery = useOrganizationsQuery();
    return (0, react_query_1.useQuery)({
        queryKey: ['tours', 'this-weekend', days],
        enabled: orgsQuery.isSuccess,
        staleTime: 5 * 60000,
        queryFn: async () => {
            const rows = await (0, client_1.apiRequest)('/tours/this-weekend', {
                query: { days, limit: WEEKEND_LIMIT },
            });
            const orgs = organizationMap(orgsQuery.data ?? []);
            return rows.map((t) => (0, mappers_1.mapApiTour)(t, orgs.get(t.orgId)));
        },
    });
}
exports.useWeekendToursQuery = useWeekendToursQuery;
function useForYouToursQuery(categories) {
    const orgsQuery = useOrganizationsQuery();
    const key = categories.slice().sort().join(',') || 'popular';
    return (0, react_query_1.useQuery)({
        queryKey: ['tours', 'for-you', key],
        enabled: orgsQuery.isSuccess,
        staleTime: 5 * 60000,
        queryFn: async () => {
            const query = { limit: FORYOU_LIMIT };
            if (categories.length > 0)
                query.categories = categories.join(',');
            const rows = await (0, client_1.apiRequest)('/tours/for-you', { query });
            const orgs = organizationMap(orgsQuery.data ?? []);
            return rows.map((t) => (0, mappers_1.mapApiTour)(t, orgs.get(t.orgId)));
        },
    });
}
exports.useForYouToursQuery = useForYouToursQuery;
function useOrganizationQuery(orgId) {
    const orgsQuery = useOrganizationsQuery();
    return (0, react_query_1.useQuery)({
        queryKey: ['organization', orgId],
        enabled: Boolean(orgId) && orgsQuery.isSuccess,
        queryFn: async () => {
            const orgs = organizationMap(orgsQuery.data ?? []);
            const cached = orgs.get(orgId);
            if (cached)
                return cached;
            return (0, client_1.apiRequest)(`/organizations/${orgId}`);
        },
    });
}
exports.useOrganizationQuery = useOrganizationQuery;
function useOrganizationDetailQuery(orgId) {
    return (0, react_query_1.useQuery)({
        queryKey: ['organization-detail', orgId],
        enabled: Boolean(orgId),
        queryFn: async () => {
            const detail = await (0, client_1.apiRequest)(`/organizations/${orgId}`);
            return {
                ...detail,
                tours: detail.tours.map((tour) => (0, mappers_1.mapApiTour)(tour, detail)),
            };
        },
    });
}
exports.useOrganizationDetailQuery = useOrganizationDetailQuery;

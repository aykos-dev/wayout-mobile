"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toPublicTourParams = exports.mapPublicSort = exports.mapApiInterest = exports.mapApiUser = exports.mapApiTour = exports.stripMarkdown = void 0;
const fallbackImage = 'https://picsum.photos/seed/booktrip-fallback/1600/1067';
const fallbackLogo = 'https://picsum.photos/seed/booktrip-logo/400/400';
function stripMarkdown(value) {
    if (!value)
        return '';
    return value
        .replace(/^#{1,6}\s+/gm, '')
        .replace(/\*\*(.*?)\*\*/g, '$1')
        .replace(/\*(.*?)\*/g, '$1')
        .replace(/\[(.*?)\]\(.*?\)/g, '$1')
        .trim();
}
exports.stripMarkdown = stripMarkdown;
function toNumber(value) {
    if (value === null || value === undefined)
        return 0;
    const number = typeof value === 'number' ? value : Number(value);
    return Number.isFinite(number) ? number : 0;
}
function orgFallback(orgId) {
    return {
        id: orgId,
        name: 'BookTrip operator',
        logoUrl: fallbackLogo,
    };
}
const VALID_CATEGORIES = [
    'waterfall',
    'peak',
    'lake',
    'canyon',
    'cave',
];
function asCategories(values) {
    if (!values)
        return [];
    return values.filter((v) => VALID_CATEGORIES.includes(v));
}
function asCoord(value) {
    if (value === null || value === undefined)
        return null;
    const n = typeof value === 'number' ? value : Number(value);
    return Number.isFinite(n) ? n : null;
}
function mapApiTour(raw, organization) {
    const org = organization ?? orgFallback(raw.orgId);
    const mediaUrls = raw.mediaUrls && raw.mediaUrls.length > 0 ? raw.mediaUrls : [fallbackImage];
    const finalPriceAmount = toNumber(raw.finalPriceAmount);
    const originalPriceAmount = toNumber(raw.priceAmount);
    const discountAmount = toNumber(raw.discountAmount);
    const discountPercent = originalPriceAmount > 0 && discountAmount > 0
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
        isFeatured: !!raw.isFeatured,
        featuredLabel: raw.featuredLabel ?? null,
    };
}
exports.mapApiTour = mapApiTour;
function mapApiUser(user, fallback) {
    return {
        id: user.id,
        name: user.fullName ?? fallback?.name ?? '',
        phone: user.phone ?? fallback?.phone ?? '',
        email: user.email ?? fallback?.email ?? null,
        photoUrl: user.avatarUrl ?? fallback?.photoUrl,
        preferredCategories: asCategories(user.preferredDestinations ?? fallback?.preferredCategories),
        maxBudget: user.preferredPriceMax
            ? toNumber(user.preferredPriceMax)
            : fallback?.maxBudget ?? 1000000,
    };
}
exports.mapApiUser = mapApiUser;
function mapApiInterest(row, organizations) {
    return {
        id: row.id,
        status: row.status,
        createdAt: row.createdAt,
        cancelledAt: row.cancelledAt,
        tour: mapApiTour(row.tour, organizations.get(row.tour.orgId)),
    };
}
exports.mapApiInterest = mapApiInterest;
function mapPublicSort(sort) {
    if (sort === 'lowestPrice')
        return 'price_asc';
    if (sort === 'recent')
        return 'created_desc';
    if (sort === 'popular')
        return 'popular';
    return 'departure_asc';
}
exports.mapPublicSort = mapPublicSort;
function toPublicTourParams(filters, page = 1, limit = 30) {
    const params = {
        sort: mapPublicSort(filters.sort),
        page,
        limit,
    };
    if (filters.query?.trim())
        params.q = filters.query.trim();
    if (filters.destination?.trim())
        params.destination = filters.destination.trim();
    if (filters.maxPrice && filters.maxPrice > 0)
        params.priceMax = filters.maxPrice;
    if (filters.duration === 'day')
        params.durationMax = 1;
    if (filters.duration === 'weekend')
        params.durationMax = 4;
    if (filters.duration === 'week')
        params.durationMin = 5;
    if ('categories' in filters && filters.categories && filters.categories.length > 0) {
        params.categories = filters.categories;
    }
    if ('difficulty' in filters && filters.difficulty) {
        params.difficulty = filters.difficulty;
    }
    return params;
}
exports.toPublicTourParams = toPublicTourParams;

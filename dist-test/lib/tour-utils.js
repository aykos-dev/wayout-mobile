"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.splitInterestedTours = exports.filterTours = exports.matchesDuration = exports.getTourSummary = exports.formatDateRange = exports.formatPrice = exports.getDurationDays = void 0;
const dayMs = 24 * 60 * 60 * 1000;
function getDurationDays(tour) {
    const departureDate = new Date(tour.departureDate);
    const returnDate = new Date(tour.returnDate);
    const departure = Date.UTC(departureDate.getUTCFullYear(), departureDate.getUTCMonth(), departureDate.getUTCDate());
    const returned = Date.UTC(returnDate.getUTCFullYear(), returnDate.getUTCMonth(), returnDate.getUTCDate());
    return Math.max(1, Math.ceil((returned - departure) / dayMs));
}
exports.getDurationDays = getDurationDays;
function formatPrice(tour) {
    return new Intl.NumberFormat('en', {
        style: 'currency',
        currency: tour.priceCurrency,
        maximumFractionDigits: 0,
    }).format(tour.finalPriceAmount);
}
exports.formatPrice = formatPrice;
function formatDateRange(tour) {
    const formatter = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' });
    return `${formatter.format(new Date(tour.departureDate))} - ${formatter.format(new Date(tour.returnDate))}`;
}
exports.formatDateRange = formatDateRange;
function getTourSummary(tour) {
    const days = getDurationDays(tour);
    return `${days} ${days === 1 ? 'day' : 'days'} | ${tour.seatsAvailable} seats left | ${tour.interestedCount} interested`;
}
exports.getTourSummary = getTourSummary;
function matchesDuration(tour, duration = 'any') {
    const days = getDurationDays(tour);
    if (duration === 'any')
        return true;
    if (duration === 'day')
        return days <= 1;
    if (duration === 'weekend')
        return days <= 4;
    return days >= 5;
}
exports.matchesDuration = matchesDuration;
function filterTours(items, filters) {
    const query = filters.query?.trim().toLowerCase() ?? '';
    const destination = filters.destination?.trim().toLowerCase() ?? '';
    return items
        .filter((tour) => {
        const haystack = [
            tour.title,
            tour.organization,
            tour.destination,
            ...tour.locationTags,
        ]
            .join(' ')
            .toLowerCase();
        const destinationHaystack = [tour.destination, ...tour.locationTags].join(' ').toLowerCase();
        if (query && !haystack.includes(query))
            return false;
        if (destination && !destinationHaystack.includes(destination))
            return false;
        if (filters.onlyAvailable && tour.seatsAvailable <= 0)
            return false;
        if (filters.maxPrice && tour.finalPriceAmount > filters.maxPrice)
            return false;
        if (!matchesDuration(tour, filters.duration))
            return false;
        return true;
    })
        .sort((first, second) => {
        if (filters.sort === 'lowestPrice')
            return first.finalPriceAmount - second.finalPriceAmount;
        if (filters.sort === 'recent')
            return new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime();
        if (filters.sort === 'popular')
            return second.interestedCount - first.interestedCount;
        return new Date(first.departureDate).getTime() - new Date(second.departureDate).getTime();
    });
}
exports.filterTours = filterTours;
function splitInterestedTours(items, interestedTourIds, now = new Date()) {
    const interested = new Set(interestedTourIds);
    const joined = items.filter((tour) => interested.has(tour.id));
    const timestamp = now.getTime();
    return {
        upcoming: joined
            .filter((tour) => new Date(tour.departureDate).getTime() >= timestamp)
            .sort((first, second) => new Date(first.departureDate).getTime() - new Date(second.departureDate).getTime()),
        past: joined
            .filter((tour) => new Date(tour.departureDate).getTime() < timestamp)
            .sort((first, second) => new Date(second.departureDate).getTime() - new Date(first.departureDate).getTime()),
    };
}
exports.splitInterestedTours = splitInterestedTours;

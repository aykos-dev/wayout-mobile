import type { Tour, TourDurationFilter, TourFilters } from '@/types';

const dayMs = 24 * 60 * 60 * 1000;

export function getDurationDays(tour: Pick<Tour, 'departureDate' | 'returnDate'>): number {
  const departureDate = new Date(tour.departureDate);
  const returnDate = new Date(tour.returnDate);
  const departure = Date.UTC(departureDate.getUTCFullYear(), departureDate.getUTCMonth(), departureDate.getUTCDate());
  const returned = Date.UTC(returnDate.getUTCFullYear(), returnDate.getUTCMonth(), returnDate.getUTCDate());
  return Math.max(1, Math.ceil((returned - departure) / dayMs));
}

export function formatPrice(tour: Pick<Tour, 'finalPriceAmount' | 'priceCurrency'>): string {
  return new Intl.NumberFormat('en', {
    style: 'currency',
    currency: tour.priceCurrency,
    maximumFractionDigits: 0,
  }).format(tour.finalPriceAmount);
}

export function formatDateRange(tour: Pick<Tour, 'departureDate' | 'returnDate'>): string {
  const formatter = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' });
  return `${formatter.format(new Date(tour.departureDate))} - ${formatter.format(new Date(tour.returnDate))}`;
}

export function getTourSummary(tour: Pick<Tour, 'departureDate' | 'returnDate' | 'seatsAvailable' | 'interestedCount'>): string {
  const days = getDurationDays(tour);
  return `${days} ${days === 1 ? 'day' : 'days'} | ${tour.seatsAvailable} seats left | ${tour.interestedCount} interested`;
}

export function matchesDuration(tour: Pick<Tour, 'departureDate' | 'returnDate'>, duration: TourDurationFilter = 'any'): boolean {
  const days = getDurationDays(tour);

  if (duration === 'any') return true;
  if (duration === 'day') return days <= 1;
  if (duration === 'weekend') return days <= 4;
  return days >= 5;
}

export function filterTours<T extends Pick<
  Tour,
  | 'title'
  | 'organization'
  | 'destination'
  | 'locationTags'
  | 'departureDate'
  | 'returnDate'
  | 'finalPriceAmount'
  | 'seatsAvailable'
  | 'interestedCount'
  | 'createdAt'
>>(items: T[], filters: TourFilters): T[] {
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

      if (query && !haystack.includes(query)) return false;
      if (destination && !destinationHaystack.includes(destination)) return false;
      if (filters.onlyAvailable && tour.seatsAvailable <= 0) return false;
      if (filters.maxPrice && tour.finalPriceAmount > filters.maxPrice) return false;
      if (!matchesDuration(tour, filters.duration)) return false;
      return true;
    })
    .sort((first, second) => {
      if (filters.sort === 'lowestPrice') return first.finalPriceAmount - second.finalPriceAmount;
      if (filters.sort === 'recent') return new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime();
      if (filters.sort === 'popular') return second.interestedCount - first.interestedCount;
      return new Date(first.departureDate).getTime() - new Date(second.departureDate).getTime();
    });
}

export function splitInterestedTours<T extends Pick<Tour, 'id' | 'departureDate'>>(
  items: T[],
  interestedTourIds: string[],
  now = new Date(),
): { upcoming: T[]; past: T[] } {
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

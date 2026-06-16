import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  mapApiTour,
  mapPublicSort,
  toPublicTourParams,
} from '../dist-test/api/mappers.js';

const rawTour = {
  id: '906377da-b627-4e83-a496-018d207b2646',
  slug: 'greater-chimgan-day-hike-by-tashkent-trails',
  orgId: 'org-1',
  title: 'Greater Chimgan day hike',
  descriptionMd: '## Greater Chimgan in a day\n\nA challenging day hike.',
  destination: 'Greater Chimgan',
  locationTags: ['Greater Chimgan'],
  departureDate: '2026-05-19T07:00:00.000Z',
  returnDate: '2026-05-20T19:00:00.000Z',
  priceAmount: '450000.00',
  discountAmount: '50000.00',
  finalPriceAmount: '400000.00',
  priceCurrency: 'UZS',
  seatsTotal: 12,
  seatsAvailable: 9,
  meetingPointDescription: 'Greater Chimgan bus',
  includes: ['Transport', 'Guide'],
  excludes: ['Insurance'],
  contactInfo: null,
  sourceMsgUrl: 'https://t.me/example/1',
  mediaUrls: ['https://picsum.photos/seed/chimgan/1600/1067'],
  itinerary: [{ day: 1, title: 'Arrival', body: 'Pickup and hike.' }],
  status: 'published',
  createdAt: '2026-05-12T14:10:05.683Z',
};

test('mapApiTour converts backend tour entity shape into mobile tour shape', () => {
  const tour = mapApiTour(rawTour, {
    id: 'org-1',
    name: 'Tashkent Trails',
    logoUrl: 'https://picsum.photos/seed/logo/400/400',
  });

  assert.equal(tour.id, rawTour.id);
  assert.equal(tour.organization, 'Tashkent Trails');
  assert.equal(tour.organizationLogo, 'https://picsum.photos/seed/logo/400/400');
  assert.equal(tour.description, 'Greater Chimgan in a day\n\nA challenging day hike.');
  assert.equal(tour.finalPriceAmount, 400000);
  assert.equal(tour.originalPriceAmount, 450000);
  assert.equal(tour.discountAmount, 50000);
  assert.equal(tour.media[0].width, 1600);
  assert.equal(tour.media[0].height, 1067);
  assert.equal(tour.itinerary?.[0].title, 'Arrival');
});

test('mapPublicSort translates mobile sort values to backend query values', () => {
  assert.equal(mapPublicSort('earliest'), 'departure_asc');
  assert.equal(mapPublicSort('lowestPrice'), 'price_asc');
  assert.equal(mapPublicSort('recent'), 'created_desc');
  assert.equal(mapPublicSort('popular'), 'popular');
});

test('toPublicTourParams translates mobile filters into backend list params', () => {
  assert.deepEqual(
    toPublicTourParams({
      query: 'chimgan',
      destination: 'Greater Chimgan',
      onlyAvailable: true,
      maxPrice: 500000,
      duration: 'weekend',
      sort: 'lowestPrice',
    }),
    {
      q: 'chimgan',
      destination: 'Greater Chimgan',
      priceMax: 500000,
      durationMax: 4,
      sort: 'price_asc',
      page: 1,
      limit: 30,
    },
  );
});

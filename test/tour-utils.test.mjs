import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  filterTours,
  getTourSummary,
  splitInterestedTours,
} from '../dist-test/lib/tour-utils.js';

const tours = [
  {
    id: 'samarkand-weekend',
    title: 'Silk Road Weekend',
    organization: 'Registon Travel',
    destination: 'Samarkand',
    locationTags: ['Samarkand', 'History', 'Uzbekistan'],
    departureDate: '2026-06-06T05:30:00.000Z',
    returnDate: '2026-06-08T18:00:00.000Z',
    finalPriceAmount: 180,
    priceCurrency: 'USD',
    seatsAvailable: 7,
    seatsTotal: 18,
    interestedCount: 24,
    createdAt: '2026-05-20T08:00:00.000Z',
  },
  {
    id: 'cappadocia-balloon',
    title: 'Cappadocia Balloon Escape',
    organization: 'Anatolia Routes',
    destination: 'Cappadocia',
    locationTags: ['Turkey', 'Balloon'],
    departureDate: '2026-07-10T02:00:00.000Z',
    returnDate: '2026-07-16T19:00:00.000Z',
    finalPriceAmount: 640,
    priceCurrency: 'USD',
    seatsAvailable: 0,
    seatsTotal: 20,
    interestedCount: 61,
    createdAt: '2026-05-16T08:00:00.000Z',
  },
  {
    id: 'charvak-day',
    title: 'Charvak Lake Reset',
    organization: 'Weekend UZ',
    destination: 'Charvak',
    locationTags: ['Nature', 'Uzbekistan'],
    departureDate: '2026-05-24T04:00:00.000Z',
    returnDate: '2026-05-24T18:00:00.000Z',
    finalPriceAmount: 48,
    priceCurrency: 'USD',
    seatsAvailable: 3,
    seatsTotal: 12,
    interestedCount: 8,
    createdAt: '2026-05-21T06:00:00.000Z',
  },
];

test('filterTours searches across title, destination, organization, and tags', () => {
  assert.deepEqual(
    filterTours(tours, { query: 'balloon', sort: 'earliest' }).map((tour) => tour.id),
    ['cappadocia-balloon'],
  );
  assert.deepEqual(
    filterTours(tours, { query: 'registon', sort: 'earliest' }).map((tour) => tour.id),
    ['samarkand-weekend'],
  );
  assert.deepEqual(
    filterTours(tours, { query: 'nature', sort: 'earliest' }).map((tour) => tour.id),
    ['charvak-day'],
  );
});

test('filterTours applies availability, destination, price, duration, and sort', () => {
  const result = filterTours(tours, {
    query: '',
    destination: 'Uzbekistan',
    onlyAvailable: true,
    maxPrice: 200,
    duration: 'weekend',
    sort: 'lowestPrice',
  });

  assert.deepEqual(
    result.map((tour) => tour.id),
    ['charvak-day', 'samarkand-weekend'],
  );
});

test('splitInterestedTours separates upcoming and past interested tours', () => {
  const split = splitInterestedTours(
    tours,
    ['charvak-day', 'cappadocia-balloon'],
    new Date('2026-06-01T00:00:00.000Z'),
  );

  assert.deepEqual(
    split.upcoming.map((tour) => tour.id),
    ['cappadocia-balloon'],
  );
  assert.deepEqual(
    split.past.map((tour) => tour.id),
    ['charvak-day'],
  );
});

test('getTourSummary produces traveler-facing compact facts', () => {
  assert.equal(getTourSummary(tours[0]), '2 days | 7 seats left | 24 interested');
});

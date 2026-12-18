import { getSupabaseClient } from './supabase-client.js';

export const FALLBACK_PACKAGES = [
  {
    slug: 'maldives-overwater-luxury',
    title: 'Maldives Overwater Luxury',
    destination: 'Maldives',
    country: 'Maldives',
    category: 'honeymoon',
    duration: '5 Days / 4 Nights',
    price: 1890,
    image: 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?auto=format&fit=crop&w=1000&q=80',
    summary: 'Speedboat transfer, daily breakfast, sunset cruise, and private overwater villa stay.',
    itinerary: [
      'Day 1: Arrival in Malé & speedboat transfer to resort',
      'Day 2: Leisure & complimentary snorkeling excursion',
      'Day 3: Sunset dolphin cruise',
      'Day 4: Spa wellness voucher & beachfront dinner',
      'Day 5: Breakfast & departure transfer'
    ],
    included: ['4 Nights Overwater Villa', 'Daily Breakfast', 'Return Speedboat Transfers', 'Sunset Dolphin Cruise'],
    excluded: ['International Flights', 'Travel Insurance', 'Personal Expenses']
  },
  {
    slug: 'istanbul-cappadocia-explorer',
    title: 'Istanbul & Cappadocia Explorer',
    destination: 'Istanbul',
    country: 'Turkey',
    category: 'family',
    duration: '7 Days / 6 Nights',
    price: 1250,
    image: 'https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?auto=format&fit=crop&w=1000&q=80',
    summary: 'Guided heritage tours, boutique hotels, Bosphorus dinner cruise, and airport transfers.',
    itinerary: [
      'Day 1: Arrival in Istanbul & hotel check-in',
      'Day 2: Old City tour (Hagia Sophia, Blue Mosque, Grand Bazaar)',
      'Day 3: Bosphorus sunset dinner cruise',
      'Day 4: Domestic flight to Cappadocia & cave hotel check-in',
      'Day 5: North Cappadocia valleys tour',
      'Day 6: Optional hot air balloon & leisure',
      'Day 7: Return transfer to airport'
    ],
    included: ['6 Nights 4-Star Hotels', 'Daily Breakfast', 'Guided City Tours', 'Airport Transfers'],
    excluded: ['International Flights', 'Hot Air Balloon Ticket', 'Visa Fees']
  },
  {
    slug: 'paris-signature-escape',
    title: 'Paris Signature Escape',
    destination: 'Paris',
    country: 'France',
    category: 'luxury',
    duration: '6 Days / 5 Nights',
    price: 1640,
    image: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1000&q=80',
    summary: 'Central 5-star hotel, Seine river cruise, and private airport transfers.',
    itinerary: [
      'Day 1: Private airport pickup & hotel check-in',
      'Day 2: Eiffel Tower & Seine River evening cruise',
      'Day 3: Louvre Museum skip-the-line entry',
      'Day 4: Versailles Palace half-day excursion',
      'Day 5: Free day for shopping in Champs-Élysées',
      'Day 6: Departure transfer'
    ],
    included: ['5 Nights Central Hotel', 'Daily Breakfast', 'Seine River Cruise', 'Private Transfers'],
    excluded: ['International Flights', 'City Tourist Tax', 'Lunch & Dinner']
  }
];

export const FALLBACK_DESTINATIONS = [
  {
    slug: 'maldives',
    name: 'Maldives',
    region: 'Indian Ocean',
    season: 'Nov – Apr',
    image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=800&q=80',
    summary: 'Overwater luxury villas, turquoise lagoons, and vibrant coral reefs.'
  },
  {
    slug: 'istanbul',
    name: 'Istanbul',
    region: 'Turkey',
    season: 'Apr – Jun, Sep – Nov',
    image: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=800&q=80',
    summary: 'Rich heritage spanning two continents, Bosphorus cruises, and vibrant bazaars.'
  },
  {
    slug: 'paris',
    name: 'Paris',
    region: 'France',
    season: 'May – Sep',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80',
    summary: 'Timeless architecture, world-class museums, and refined culinary experiences.'
  }
];

export const FALLBACK_HOTELS = [
  {
    slug: 'azure-lagoon',
    name: 'Azure Lagoon Resort & Spa',
    location: 'Maldives',
    stars: '5 Star',
    pricePerNight: 420,
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
    summary: 'Private beach, infinity pool, fine dining, and family water villas.'
  }
];

export const FALLBACK_TOURS = [
  {
    title: 'Bosphorus Sunset Yacht Cruise',
    location: 'Istanbul, Turkey',
    duration: 'Half Day',
    price: 85,
    image: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=800&q=80',
    summary: 'Sail between Europe and Asia with guided commentary and refreshments.'
  }
];

export async function fetchPackages() {
  const supabase = await getSupabaseClient();
  if (!supabase) return FALLBACK_PACKAGES;

  const { data, error } = await supabase
    .from('packages')
    .select(`
      slug, title_en, category, duration_days, duration_nights, price_usd,
      summary_en, included_items, excluded_items,
      destinations(name_en, country),
      package_images(image_url, sort_order),
      package_itineraries(day_number, title_en, description_en)
    `)
    .eq('is_published', true)
    .order('created_at', { ascending: false });

  if (error || !data?.length) return FALLBACK_PACKAGES;

  return data.map((row) => {
    const sortedImgs = [...(row.package_images || [])].sort((a, b) => a.sort_order - b.sort_order);
    const sortedDays = [...(row.package_itineraries || [])].sort((a, b) => a.day_number - b.day_number);
    return {
      slug: row.slug,
      title: row.title_en,
      destination: row.destinations?.name_en || row.destinations?.country || 'International',
      country: row.destinations?.country || 'International',
      category: row.category,
      duration: `${row.duration_days} Days / ${row.duration_nights} Nights`,
      price: Number(row.price_usd),
      image: sortedImgs[0]?.image_url || FALLBACK_PACKAGES[0].image,
      summary: row.summary_en,
      itinerary: sortedDays.length
        ? sortedDays.map((d) => `Day ${d.day_number}: ${d.title_en} — ${d.description_en}`)
        : FALLBACK_PACKAGES[0].itinerary,
      included: row.included_items?.length ? row.included_items : ['Resort Stay', 'Daily Breakfast'],
      excluded: row.excluded_items?.length ? row.excluded_items : ['International Flights']
    };
  });
}

export async function fetchDestinations() {
  const supabase = await getSupabaseClient();
  if (!supabase) return FALLBACK_DESTINATIONS;

  const { data, error } = await supabase
    .from('destinations')
    .select('slug, name_en, region, country, best_season, summary_en, destination_images(image_url, sort_order)')
    .eq('is_published', true)
    .order('created_at', { ascending: false });

  if (error || !data?.length) return FALLBACK_DESTINATIONS;

  return data.map((d) => ({
    slug: d.slug,
    name: d.name_en,
    region: d.region,
    season: d.best_season || 'Year-round',
    image: d.destination_images?.[0]?.image_url || FALLBACK_DESTINATIONS[0].image,
    summary: d.summary_en
  }));
}

export async function fetchHotels() {
  const supabase = await getSupabaseClient();
  if (!supabase) return FALLBACK_HOTELS;

  const { data, error } = await supabase
    .from('hotels')
    .select('slug, name_en, location_label, star_rating, price_per_night_usd, summary_en, hotel_images(image_url, sort_order)')
    .eq('is_published', true);

  if (error || !data?.length) return FALLBACK_HOTELS;

  return data.map((h) => ({
    slug: h.slug,
    name: h.name_en,
    location: h.location_label,
    stars: `${h.star_rating} Star`,
    pricePerNight: Number(h.price_per_night_usd),
    image: h.hotel_images?.[0]?.image_url || FALLBACK_HOTELS[0].image,
    summary: h.summary_en
  }));
}

export async function fetchTours() {
  const supabase = await getSupabaseClient();
  if (!supabase) return FALLBACK_TOURS;

  const { data, error } = await supabase
    .from('tours')
    .select('title_en, duration_label, price_usd, summary_en, destinations(name_en, country), tour_images(image_url, sort_order)')
    .eq('is_published', true);

  if (error || !data?.length) return FALLBACK_TOURS;

  return data.map((t) => ({
    title: t.title_en,
    location: t.destinations ? `${t.destinations.name_en}, ${t.destinations.country}` : 'International',
    duration: t.duration_label,
    price: Number(t.price_usd),
    image: t.tour_images?.[0]?.image_url || FALLBACK_TOURS[0].image,
    summary: t.summary_en
  }));
}
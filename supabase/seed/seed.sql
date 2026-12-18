-- Treasure Gate Travel - Sample Seed Data
INSERT INTO public.destinations (slug, name_en, name_ar, region, country, best_season, summary_en, summary_ar, is_featured)
VALUES
  ('maldives', 'Maldives', 'المالديف', 'Indian Ocean', 'Maldives', 'Nov – Apr', 'Overwater villas, turquoise lagoons, and private island serenity.', 'فلل فوق الماء وبحيرات تركوازية وهدوء الجزر الخاصة.', TRUE),
  ('istanbul', 'Istanbul', 'إسطنبول', 'Middle East & Europe', 'Turkey', 'Apr – Jun, Sep – Nov', 'Rich heritage, Bosphorus cruises, and vibrant culinary culture.', 'إرث تاريخي عريق ورحلات البوسفور والثقافة المتنوعة.', TRUE),
  ('paris', 'Paris', 'باريس', 'Western Europe', 'France', 'May – Sep', 'Timeless elegance, art landmarks, and luxury city escapes.', 'أناقة خالدة ومعالم فنية ورحلات مدن فاخرة.', TRUE),
  ('bali', 'Bali', 'بالي', 'Southeast Asia', 'Indonesia', 'May – Oct', 'Tropical resorts, lush rice terraces, and tranquil beach retreats.', 'منتجعات استوائية ومدرجات أرز وشواطئ هادئة.', TRUE)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.packages (
  slug, destination_id, title_en, title_ar, category, duration_days, duration_nights,
  price_usd, summary_en, summary_ar, included_items, excluded_items, is_featured, is_published
)
SELECT
  'maldives-overwater-luxury',
  d.id,
  'Maldives Overwater Luxury',
  'المالديف الفاخرة فوق الماء',
  'honeymoon',
  5,
  4,
  1890.00,
  'Speedboat transfer, daily breakfast, sunset cruise, and private overwater villa stay.',
  'انتقال بالقارب السريع، إفطار يومي، رحلة غروب، وإقامة في فيلا فوق الماء.',
  ARRAY['4 Nights Overwater Villa', 'Daily Breakfast', 'Return Speedboat Transfers', 'Sunset Dolphin Cruise'],
  ARRAY['International Flights', 'Travel Insurance', 'Personal Expenses'],
  TRUE,
  TRUE
FROM public.destinations d WHERE d.slug = 'maldives'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.package_itineraries (package_id, day_number, title_en, description_en)
SELECT p.id, 1, 'Arrival & Speedboat Transfer', 'Arrive in Malé and transfer by speedboat to your island resort.'
FROM public.packages p WHERE p.slug = 'maldives-overwater-luxury'
ON CONFLICT (package_id, day_number) DO NOTHING;

INSERT INTO public.hotels (slug, destination_id, name_en, location_label, star_rating, price_per_night_usd, summary_en, facilities, is_featured)
SELECT
  'azure-lagoon',
  d.id,
  'Azure Lagoon Resort & Spa',
  'Maldives',
  5,
  420.00,
  'Private beach, infinity pool, fine dining, and family water villas.',
  ARRAY['Free Wi-Fi', 'Infinity Pool', 'Spa & Wellness', 'Airport Transfer'],
  TRUE
FROM public.destinations d WHERE d.slug = 'maldives'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.tours (slug, destination_id, title_en, category, duration_label, price_usd, summary_en)
SELECT
  'bosphorus-sunset-cruise',
  d.id,
  'Bosphorus Sunset Yacht Cruise',
  'Cruise',
  'Half Day',
  85.00,
  'Sail between Europe and Asia with guided commentary and refreshments.'
FROM public.destinations d WHERE d.slug = 'istanbul'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.testimonials (customer_name, destination_label, rating, quote_en, is_approved)
VALUES
  ('Tariq Al-Mansoor', 'Maldives', 5, 'Treasure Gate Travel organized our anniversary trip smoothly from start to finish.', TRUE),
  ('Nadia Haddad', 'Istanbul & Cappadocia', 5, 'Great hotel selection and quick WhatsApp support whenever we had a question.', TRUE)
ON CONFLICT DO NOTHING;
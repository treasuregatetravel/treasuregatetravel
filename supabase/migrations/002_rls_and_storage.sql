-- Treasure Gate Travel - Row Level Security & Storage Buckets
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.destination_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.package_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.package_itineraries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hotels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hotel_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tours ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tour_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.travel_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.travel_request_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;

-- Profiles: users read/update own profile; admins read all
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own_or_admin" ON public.profiles
  FOR UPDATE USING (auth.uid() = id OR public.is_admin());

-- User roles: users can view own role; only admins manage roles
CREATE POLICY "user_roles_select_own_or_admin" ON public.user_roles
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "user_roles_admin_all" ON public.user_roles
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Public catalog tables: public reads published; admins manage all
CREATE POLICY "destinations_public_read" ON public.destinations
  FOR SELECT USING (is_published = TRUE OR public.is_admin());
CREATE POLICY "destinations_admin_write" ON public.destinations
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "destination_images_public_read" ON public.destination_images
  FOR SELECT USING (TRUE);
CREATE POLICY "destination_images_admin_write" ON public.destination_images
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "packages_public_read" ON public.packages
  FOR SELECT USING (is_published = TRUE OR public.is_admin());
CREATE POLICY "packages_admin_write" ON public.packages
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "package_images_public_read" ON public.package_images
  FOR SELECT USING (TRUE);
CREATE POLICY "package_images_admin_write" ON public.package_images
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "package_itineraries_public_read" ON public.package_itineraries
  FOR SELECT USING (TRUE);
CREATE POLICY "package_itineraries_admin_write" ON public.package_itineraries
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "hotels_public_read" ON public.hotels
  FOR SELECT USING (is_published = TRUE OR public.is_admin());
CREATE POLICY "hotels_admin_write" ON public.hotels
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "hotel_images_public_read" ON public.hotel_images
  FOR SELECT USING (TRUE);
CREATE POLICY "hotel_images_admin_write" ON public.hotel_images
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "tours_public_read" ON public.tours
  FOR SELECT USING (is_published = TRUE OR public.is_admin());
CREATE POLICY "tours_admin_write" ON public.tours
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "tour_images_public_read" ON public.tour_images
  FOR SELECT USING (TRUE);
CREATE POLICY "tour_images_admin_write" ON public.tour_images
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "offers_public_read" ON public.offers
  FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "offers_admin_write" ON public.offers
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "testimonials_public_read" ON public.testimonials
  FOR SELECT USING (is_approved = TRUE OR public.is_admin());
CREATE POLICY "testimonials_admin_write" ON public.testimonials
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "website_settings_public_read" ON public.website_settings
  FOR SELECT USING (TRUE);
CREATE POLICY "website_settings_admin_write" ON public.website_settings
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Travel Requests: anyone can submit a request; authenticated owner or admin reads; admin updates
CREATE POLICY "travel_requests_insert_public" ON public.travel_requests
  FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "travel_requests_select_owner_or_admin" ON public.travel_requests
  FOR SELECT USING (
    (auth.uid() IS NOT NULL AND user_id = auth.uid())
    OR public.is_admin()
  );
CREATE POLICY "travel_requests_admin_update" ON public.travel_requests
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Travel request items
CREATE POLICY "request_items_insert_public" ON public.travel_request_items
  FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "request_items_select_admin" ON public.travel_request_items
  FOR SELECT USING (public.is_admin());

-- Enquiries & Newsletter: public insert; admin read/manage
CREATE POLICY "enquiries_insert_public" ON public.enquiries
  FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "enquiries_admin_all" ON public.enquiries
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "newsletter_insert_public" ON public.newsletter_subscribers
  FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "newsletter_admin_read" ON public.newsletter_subscribers
  FOR SELECT USING (public.is_admin());

-- Notifications & Admin logs: admin only
CREATE POLICY "notifications_admin_all" ON public.notifications
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "activity_logs_admin_all" ON public.admin_activity_logs
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Storage Buckets (5MB max, image MIME types)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('logos', 'logos', TRUE, 5242880, ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']),
  ('destinations', 'destinations', TRUE, 5242880, ARRAY['image/png', 'image/jpeg', 'image/webp']),
  ('packages', 'packages', TRUE, 5242880, ARRAY['image/png', 'image/jpeg', 'image/webp']),
  ('hotels', 'hotels', TRUE, 5242880, ARRAY['image/png', 'image/jpeg', 'image/webp']),
  ('tours', 'tours', TRUE, 5242880, ARRAY['image/png', 'image/jpeg', 'image/webp']),
  ('testimonials', 'testimonials', TRUE, 5242880, ARRAY['image/png', 'image/jpeg', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

-- Storage Policies: public read, admin write/delete
CREATE POLICY "storage_public_read_wgt" ON storage.objects
  FOR SELECT USING (bucket_id IN ('logos', 'destinations', 'packages', 'hotels', 'tours', 'testimonials'));

CREATE POLICY "storage_admin_insert_wgt" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id IN ('logos', 'destinations', 'packages', 'hotels', 'tours', 'testimonials')
    AND public.is_admin()
  );

CREATE POLICY "storage_admin_update_wgt" ON storage.objects
  FOR UPDATE USING (
    bucket_id IN ('logos', 'destinations', 'packages', 'hotels', 'tours', 'testimonials')
    AND public.is_admin()
  );

CREATE POLICY "storage_admin_delete_wgt" ON storage.objects
  FOR DELETE USING (
    bucket_id IN ('logos', 'destinations', 'packages', 'hotels', 'tours', 'testimonials')
    AND public.is_admin()
  );
-- ╔══════════════════════════════════════════════════════════════╗
-- ║  WorkerHub — Supabase Schema (Run in SQL Editor)           ║
-- ║  Creates all tables, RLS policies, triggers & seed data    ║
-- ╚══════════════════════════════════════════════════════════════╝

-- ============================================================
-- 1. PROFILES TABLE (extends auth.users)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  phone TEXT DEFAULT '',
  avatar TEXT DEFAULT '',
  active_role TEXT CHECK (active_role IN ('client', 'worker', 'admin')) DEFAULT NULL,
  roles TEXT[] DEFAULT ARRAY['client', 'worker'],
  preferred_language TEXT DEFAULT 'en' CHECK (preferred_language IN ('en', 'ar')),
  city TEXT DEFAULT '',
  country TEXT DEFAULT '',
  is_verified BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 2. CATEGORIES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name_en TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  icon TEXT DEFAULT '',
  description_en TEXT DEFAULT '',
  description_ar TEXT DEFAULT '',
  search_tags TEXT[] DEFAULT '{}',
  is_active BOOLEAN DEFAULT TRUE,
  sort_order INT DEFAULT 0,
  worker_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 3. WORKERS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.workers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT '',
  title_ar TEXT DEFAULT '',
  bio TEXT DEFAULT '',
  bio_ar TEXT DEFAULT '',
  skills TEXT[] DEFAULT '{}',
  skills_ar TEXT[] DEFAULT '{}',
  category TEXT NOT NULL DEFAULT '',
  search_tags TEXT[] DEFAULT '{}',
  experience INT DEFAULT 0,
  city TEXT DEFAULT '',
  country TEXT DEFAULT '',
  service_radius INT DEFAULT 25,
  rating_average NUMERIC(2,1) DEFAULT 0 CHECK (rating_average >= 0 AND rating_average <= 5),
  rating_count INT DEFAULT 0,
  completed_jobs INT DEFAULT 0,
  response_time INT DEFAULT 30,
  is_available BOOLEAN DEFAULT TRUE,
  working_hours_start TEXT DEFAULT '09:00',
  working_hours_end TEXT DEFAULT '18:00',
  working_days TEXT[] DEFAULT ARRAY['Sun','Mon','Tue','Wed','Thu'],
  is_verified BOOLEAN DEFAULT FALSE,
  is_featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 4. BOOKINGS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  worker_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  worker_profile_id UUID REFERENCES public.workers(id) ON DELETE SET NULL,
  -- Service details
  service_title TEXT NOT NULL DEFAULT '',
  service_description TEXT DEFAULT '',
  service_category TEXT DEFAULT '',
  -- Status
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','in_progress','completed','cancelled','disputed')),
  -- Scheduling
  scheduled_date DATE NOT NULL DEFAULT CURRENT_DATE,
  scheduled_time TEXT NOT NULL DEFAULT '10:00',
  -- Location
  address TEXT DEFAULT '',
  city TEXT DEFAULT '',
  -- Client contact
  client_phone TEXT NOT NULL DEFAULT '',
  -- Messages
  client_message TEXT DEFAULT '',
  worker_response TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 5. NOTIFICATIONS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('new_booking','booking_accepted','booking_rejected','booking_completed','booking_cancelled','new_review','system','info','message')),
  title TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL DEFAULT '',
  related_booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  action_link TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 6. MESSAGES (Chat System)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 6.5. REVIEWS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  reviewer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  worker_id UUID NOT NULL REFERENCES public.workers(id) ON DELETE CASCADE,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT DEFAULT '',
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);


-- ============================================================
-- 7. INDEXES (for performance)
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_workers_category ON public.workers(category);
CREATE INDEX IF NOT EXISTS idx_workers_city ON public.workers(city);
CREATE INDEX IF NOT EXISTS idx_workers_country ON public.workers(country);
CREATE INDEX IF NOT EXISTS idx_workers_available ON public.workers(is_available);
CREATE INDEX IF NOT EXISTS idx_workers_featured ON public.workers(is_featured);
CREATE INDEX IF NOT EXISTS idx_workers_rating ON public.workers(rating_average DESC);
CREATE INDEX IF NOT EXISTS idx_workers_user_id ON public.workers(user_id);

CREATE INDEX IF NOT EXISTS idx_bookings_client ON public.bookings(client_id);
CREATE INDEX IF NOT EXISTS idx_bookings_worker ON public.bookings(worker_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_created ON public.bookings(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON public.notifications(is_read);

CREATE INDEX IF NOT EXISTS idx_reviews_worker ON public.reviews(worker_id);
CREATE INDEX IF NOT EXISTS idx_categories_slug ON public.categories(slug);


-- ============================================================
-- 8. ENABLE ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;


-- ============================================================
-- 9. RLS POLICIES — PROFILES
-- ============================================================
-- Anyone authenticated can read any profile
CREATE POLICY "profiles_select_authenticated"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (true);

-- Users can only update their own profile
CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Allow insert for new users (triggered by auth signup)
CREATE POLICY "profiles_insert_own"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (id = auth.uid());


-- ============================================================
-- 10. RLS POLICIES — WORKERS
-- ============================================================
-- Anyone authenticated can read workers
CREATE POLICY "workers_select_authenticated"
  ON public.workers FOR SELECT
  TO authenticated
  USING (true);

-- Also allow anonymous (non-logged-in) users to browse workers
CREATE POLICY "workers_select_anon"
  ON public.workers FOR SELECT
  TO anon
  USING (true);

-- Workers can insert their own profile
CREATE POLICY "workers_insert_own"
  ON public.workers FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Workers can update their own profile
CREATE POLICY "workers_update_own"
  ON public.workers FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Workers can delete their own profile
CREATE POLICY "workers_delete_own"
  ON public.workers FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());


-- ============================================================
-- 11. RLS POLICIES — BOOKINGS
-- ============================================================
-- Clients can see their own bookings
CREATE POLICY "bookings_select_client"
  ON public.bookings FOR SELECT
  TO authenticated
  USING (client_id = auth.uid());

-- Workers can see bookings assigned to them
CREATE POLICY "bookings_select_worker"
  ON public.bookings FOR SELECT
  TO authenticated
  USING (worker_id = auth.uid());

-- Only authenticated users can create bookings (as client)
CREATE POLICY "bookings_insert_client"
  ON public.bookings FOR INSERT
  TO authenticated
  WITH CHECK (client_id = auth.uid());

-- Workers can update bookings assigned to them (accept/reject)
CREATE POLICY "bookings_update_worker"
  ON public.bookings FOR UPDATE
  TO authenticated
  USING (worker_id = auth.uid())
  WITH CHECK (worker_id = auth.uid());

-- Clients can update their own bookings (cancel)
CREATE POLICY "bookings_update_client"
  ON public.bookings FOR UPDATE
  TO authenticated
  USING (client_id = auth.uid())
  WITH CHECK (client_id = auth.uid());


-- ============================================================
-- 12. RLS POLICIES — NOTIFICATIONS
-- ============================================================
-- Users can only see their own notifications
CREATE POLICY "notifications_select_own"
  ON public.notifications FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- System can insert notifications (via service role or triggers)
CREATE POLICY "notifications_insert_authenticated"
  ON public.notifications FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Users can update (mark as read) their own notifications
CREATE POLICY "notifications_update_own"
  ON public.notifications FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());


-- ============================================================
-- 13. RLS POLICIES — REVIEWS
-- ============================================================
-- Anyone authenticated can read reviews
CREATE POLICY "reviews_select_authenticated"
  ON public.reviews FOR SELECT
  TO authenticated
  USING (true);

-- Anon can also read reviews
CREATE POLICY "reviews_select_anon"
  ON public.reviews FOR SELECT
  TO anon
  USING (true);

-- Only the reviewer can insert
CREATE POLICY "reviews_insert_own"
  ON public.reviews FOR INSERT
  TO authenticated
  WITH CHECK (reviewer_id = auth.uid());


-- ============================================================
-- 13.5. RLS POLICIES — MESSAGES
-- ============================================================
-- Clients can read messages for their bookings
CREATE POLICY "messages_select_client"
  ON public.messages FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = messages.booking_id AND b.client_id = auth.uid()
    )
  );

-- Workers can read messages for their bookings
CREATE POLICY "messages_select_worker"
  ON public.messages FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = messages.booking_id AND b.worker_id = auth.uid()
    )
  );

-- Clients can send messages to their bookings
CREATE POLICY "messages_insert_client"
  ON public.messages FOR INSERT
  TO authenticated
  WITH CHECK (
    sender_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = messages.booking_id AND b.client_id = auth.uid()
    )
  );

-- Workers can send messages to their bookings
CREATE POLICY "messages_insert_worker"
  ON public.messages FOR INSERT
  TO authenticated
  WITH CHECK (
    sender_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = messages.booking_id AND b.worker_id = auth.uid()
    )
  );


-- ============================================================
-- 14. RLS POLICIES — CATEGORIES
-- ============================================================
-- Everyone can read categories (even anonymous)
CREATE POLICY "categories_select_all"
  ON public.categories FOR SELECT
  TO anon, authenticated
  USING (true);


-- ============================================================
-- 15. AUTO-CREATE PROFILE ON SIGNUP (Trigger)
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name, phone, avatar)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'name', ''),
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    'https://api.dicebear.com/7.x/avataaars/svg?seed=' || COALESCE(NEW.raw_user_meta_data->>'name', NEW.id::TEXT)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if exists, then create
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();


-- ============================================================
-- 16. AUTO-UPDATE updated_at TIMESTAMP (Trigger)
-- ============================================================
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS profiles_updated_at ON public.profiles;
CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS workers_updated_at ON public.workers;
CREATE TRIGGER workers_updated_at
  BEFORE UPDATE ON public.workers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS bookings_updated_at ON public.bookings;
CREATE TRIGGER bookings_updated_at
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();


-- ============================================================
-- 17. AUTO-CREATE NOTIFICATION ON BOOKING INSERT (Trigger)
-- ============================================================
CREATE OR REPLACE FUNCTION public.notify_new_booking()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.notifications (user_id, type, title, message, related_booking_id)
  VALUES (
    NEW.worker_id,
    'new_booking',
    'New Booking Request 📋',
    'You have a new booking request for "' || NEW.service_title || '"',
    NEW.id
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_booking_created ON public.bookings;
CREATE TRIGGER on_booking_created
  AFTER INSERT ON public.bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_new_booking();


-- ============================================================
-- 18. AUTO-NOTIFY ON BOOKING STATUS CHANGE (Trigger)
-- ============================================================
CREATE OR REPLACE FUNCTION public.notify_booking_status_change()
RETURNS TRIGGER AS $$
DECLARE
  notify_user UUID;
  notify_type TEXT;
  notify_title TEXT;
  notify_msg TEXT;
BEGIN
  -- Only fire when status actually changes
  IF OLD.status = NEW.status THEN
    RETURN NEW;
  END IF;

  -- Determine who to notify and what to say
  IF NEW.status = 'accepted' THEN
    notify_user := NEW.client_id;
    notify_type := 'booking_accepted';
    notify_title := 'Booking Accepted! ✅';
    notify_msg := 'Your booking "' || NEW.service_title || '" has been accepted.';
  ELSIF NEW.status = 'cancelled' AND OLD.status = 'pending' THEN
    notify_user := NEW.client_id;
    notify_type := 'booking_rejected';
    notify_title := 'Booking Declined ❌';
    notify_msg := 'Your booking "' || NEW.service_title || '" was declined.';
  ELSIF NEW.status = 'completed' THEN
    notify_user := NEW.client_id;
    notify_type := 'booking_completed';
    notify_title := 'Booking Completed 🎉';
    notify_msg := 'Your booking "' || NEW.service_title || '" has been completed.';
  ELSIF NEW.status = 'cancelled' THEN
    -- Client cancelled → notify worker
    notify_user := NEW.worker_id;
    notify_type := 'booking_cancelled';
    notify_title := 'Booking Cancelled';
    notify_msg := 'Booking "' || NEW.service_title || '" was cancelled.';
  ELSE
    RETURN NEW;
  END IF;

  INSERT INTO public.notifications (user_id, type, title, message, related_booking_id)
  VALUES (notify_user, notify_type, notify_title, notify_msg, NEW.id);

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_booking_status_changed ON public.bookings;
CREATE TRIGGER on_booking_status_changed
  AFTER UPDATE ON public.bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_booking_status_change();


-- ============================================================
-- 19. UPDATE WORKER RATING AFTER REVIEW (Trigger)
-- ============================================================
CREATE OR REPLACE FUNCTION public.update_worker_rating()
RETURNS TRIGGER AS $$
DECLARE
  avg_rating NUMERIC;
  total_count INT;
BEGIN
  SELECT AVG(rating), COUNT(*) INTO avg_rating, total_count
  FROM public.reviews
  WHERE worker_id = NEW.worker_id;

  UPDATE public.workers
  SET rating_average = ROUND(avg_rating::NUMERIC, 1),
      rating_count = total_count
  WHERE id = NEW.worker_id;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_review_created ON public.reviews;
CREATE TRIGGER on_review_created
  AFTER INSERT ON public.reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.update_worker_rating();


-- ============================================================
-- 19.5. AUTO-CREATE NOTIFICATION ON NEW MESSAGE (Trigger)
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_message()
RETURNS TRIGGER AS $$
DECLARE
  v_booking_client_id UUID;
  v_booking_worker_id UUID;
  v_recipient_id UUID;
  v_sender_name TEXT;
BEGIN
  -- Get booking details
  SELECT client_id, worker_id INTO v_booking_client_id, v_booking_worker_id
  FROM public.bookings
  WHERE id = NEW.booking_id;

  -- Determine recipient (if sender is client, recipient is worker, else client)
  IF NEW.sender_id = v_booking_client_id THEN
    v_recipient_id := v_booking_worker_id;
  ELSE
    v_recipient_id := v_booking_client_id;
  END IF;

  -- Get sender name
  SELECT name INTO v_sender_name FROM public.profiles WHERE id = NEW.sender_id;

  -- Insert notification
  INSERT INTO public.notifications (user_id, title, message, type, action_link)
  VALUES (
    v_recipient_id,
    'New Message from ' || v_sender_name,
    NEW.content,
    'info',
    '/dashboard'
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_message_created ON public.messages;
CREATE TRIGGER on_message_created
  AFTER INSERT ON public.messages
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_message();


-- ============================================================
-- 20. SEED CATEGORIES
-- ============================================================
INSERT INTO public.categories (slug, name_en, name_ar, icon, description_en, description_ar, search_tags, sort_order) VALUES
  ('plumbing',   'Plumbing',    'سباكة',        '🔧', 'Pipe repair, installation & maintenance', 'إصلاح وتركيب وصيانة الأنابيب', ARRAY['plumbing','plumber','سباكة','سباك','pipe','أنابيب','water','مياه'], 0),
  ('electrical', 'Electrical',  'كهرباء',       '⚡', 'Wiring, circuits & electrical repair',    'أسلاك ودوائر وإصلاح كهربائي',  ARRAY['electrical','electrician','كهرباء','كهربائي','wiring','أسلاك','circuit'], 1),
  ('painting',   'Painting',    'دهان',         '🎨', 'Interior & exterior painting',            'دهان داخلي وخارجي',            ARRAY['painting','painter','دهان','نقاش','paint','طلاء'], 2),
  ('carpentry',  'Carpentry',   'نجارة',        '🪚', 'Custom furniture & woodwork',              'أثاث مخصص وأعمال خشبية',       ARRAY['carpentry','carpenter','نجارة','نجار','wood','خشب','furniture','أثاث'], 3),
  ('cleaning',   'Cleaning',    'تنظيف',        '🧹', 'Deep cleaning & sanitization',            'تنظيف عميق وتعقيم',            ARRAY['cleaning','cleaner','تنظيف','نظافة','منظف','sanitization'], 4),
  ('ac_repair',  'AC Repair',   'صيانة تكييف',  '❄️', 'AC installation & repair',                'تركيب وإصلاح التكييف',          ARRAY['ac','ac repair','تكييف','صيانة تكييف','air conditioning','مكيف','تبريد'], 5),
  ('moving',     'Moving',      'نقل أثاث',     '🚚', 'Residential & office moving',             'نقل سكني ومكتبي',              ARRAY['moving','mover','نقل','نقل أثاث','نقل عفش','packing'], 6),
  ('gardening',  'Gardening',   'حدائق',        '🌿', 'Landscape design & plant care',           'تصميم حدائق ورعاية نباتات',    ARRAY['gardening','gardener','حدائق','بستاني','landscape','زراعة','نباتات'], 7),
  ('welding',    'Welding',     'لحام',         '🔩', 'Metal welding & fabrication',             'لحام معادن وتصنيع',            ARRAY['welding','welder','لحام','لحّام','metal','معادن','حديد'], 8),
  ('tiling',     'Tiling',      'بلاط',         '🏗️', 'Floor & wall tiling',                     'بلاط أرضيات وجدران',           ARRAY['tiling','tiler','بلاط','بلّاط','tiles','سيراميك','ceramic'], 9)
ON CONFLICT (slug) DO NOTHING;


-- ============================================================
-- 21. ENABLE REALTIME FOR KEY TABLES
-- ============================================================
-- This enables Supabase Realtime subscriptions on these tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.bookings;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;


-- ============================================================
-- ✅ DONE! Schema created successfully.
-- ============================================================
-- Next steps:
-- 1. Create sample users via Supabase Auth (Dashboard → Authentication → Users)
-- 2. Or sign up through the app after connecting the frontend
-- ============================================================

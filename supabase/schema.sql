-- Neuramed PostgreSQL & Supabase Schema
-- Includes all 10 core tables, relationships, indexes, and Row Level Security (RLS) policies.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. USERS
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'donor' CHECK (role IN ('donor', 'ngo', 'admin')),
  phone TEXT,
  location TEXT,
  emergency_contact TEXT,
  avatar_url TEXT,
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  notification_preferences JSONB NOT NULL DEFAULT '{"inApp": true, "browserPush": false, "expiryAlerts": true, "lowStockAlerts": true, "donationUpdates": true}'::jsonb,
  privacy_settings JSONB NOT NULL DEFAULT '{"shareLocationWithVerifiedNgo": true, "anonymizePublicStats": true}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. MEDICINES
CREATE TABLE IF NOT EXISTS public.medicines (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  image_url TEXT,
  dosage TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  unit TEXT NOT NULL DEFAULT 'tablets',
  start_date DATE NOT NULL,
  end_date DATE,
  expiry_date DATE NOT NULL,
  frequency TEXT NOT NULL DEFAULT 'Daily' CHECK (frequency IN ('Daily', 'Weekly', 'Custom')),
  times_per_day INTEGER NOT NULL DEFAULT 1,
  reminder_times TEXT[] NOT NULL DEFAULT ARRAY['08:00'],
  additional_instructions TEXT,
  doctor_instructions TEXT,
  low_stock_threshold INTEGER NOT NULL DEFAULT 5,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. MEDICATION SCHEDULES
CREATE TABLE IF NOT EXISTS public.medication_schedules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  medicine_id UUID NOT NULL REFERENCES public.medicines(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  scheduled_time TEXT NOT NULL,
  frequency TEXT NOT NULL DEFAULT 'Daily',
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. MEDICATION LOGS
CREATE TABLE IF NOT EXISTS public.medication_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  medicine_id UUID NOT NULL REFERENCES public.medicines(id) ON DELETE CASCADE,
  schedule_id UUID REFERENCES public.medication_schedules(id) ON DELETE SET NULL,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  scheduled_for TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('taken', 'skipped', 'missed', 'upcoming')),
  actioned_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('upcoming_reminder', 'medicine_taken', 'missed_dose', 'low_stock', 'expiry_warning', 'donation_update', 'system')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN NOT NULL DEFAULT FALSE,
  related_entity_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. NGOS
CREATE TABLE IF NOT EXISTS public.ngos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  registration_number TEXT UNIQUE NOT NULL,
  description TEXT,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  website TEXT,
  accepted_categories TEXT[] NOT NULL DEFAULT ARRAY['General', 'Analgesics', 'Antibiotics', 'Chronic Care'],
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'under_review', 'verified', 'rejected')),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. NGO VERIFICATIONS
CREATE TABLE IF NOT EXISTS public.ngo_verifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ngo_id UUID NOT NULL REFERENCES public.ngos(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL,
  document_url TEXT NOT NULL,
  pharmacist_license_no TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  review_notes TEXT,
  decision TEXT CHECK (decision IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
  reviewed_at TIMESTAMPTZ
);

-- 8. DONATION REQUESTS
CREATE TABLE IF NOT EXISTS public.donation_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  donor_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  ngo_id UUID REFERENCES public.ngos(id) ON DELETE SET NULL,
  medicine_name TEXT NOT NULL,
  manufacturer TEXT NOT NULL,
  category TEXT NOT NULL,
  available_quantity INTEGER NOT NULL CHECK (available_quantity > 0),
  expiry_date DATE NOT NULL,
  batch_number TEXT,
  packaging_condition TEXT NOT NULL CHECK (packaging_condition IN ('Sealed / Unopened', 'Intact Blister Pack', 'Damaged / Opened')),
  storage_info TEXT NOT NULL,
  image_urls TEXT[] DEFAULT ARRAY[]::TEXT[],
  pickup_location TEXT NOT NULL,
  contact_details TEXT NOT NULL,
  eligibility_passed BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'Pending Review' CHECK (status IN ('Pending Review', 'Under Verification', 'Approved', 'Collection Scheduled', 'Collected', 'Rejected')),
  collection_date TIMESTAMPTZ,
  rejection_reason TEXT,
  reported BOOLEAN NOT NULL DEFAULT FALSE,
  report_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. DONATION STATUS HISTORY
CREATE TABLE IF NOT EXISTS public.donation_status_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  donation_id UUID NOT NULL REFERENCES public.donation_requests(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  updated_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. ADMIN ACTIVITY LOGS
CREATE TABLE IF NOT EXISTS public.admin_activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  admin_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id UUID,
  details JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ROW LEVEL SECURITY (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medication_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medication_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ngos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ngo_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donation_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donation_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_activity_logs ENABLE ROW LEVEL SECURITY;

-- Helper function to check admin role
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Helper function to check verified NGO role
CREATE OR REPLACE FUNCTION public.is_verified_ngo()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.ngos WHERE user_id = auth.uid() AND verification_status = 'verified'
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Users policies
CREATE POLICY "Users can view own profile" ON public.users FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid() = id OR public.is_admin());

-- Medicines policies (strict private access)
CREATE POLICY "Users manage own medicines" ON public.medicines FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage own schedules" ON public.medication_schedules FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage own logs" ON public.medication_logs FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage own notifications" ON public.notifications FOR ALL USING (auth.uid() = user_id);

-- NGO policies
CREATE POLICY "Anyone can view verified NGOs" ON public.ngos FOR SELECT USING (verification_status = 'verified' OR user_id = auth.uid() OR public.is_admin());
CREATE POLICY "NGO owners update own org" ON public.ngos FOR UPDATE USING (user_id = auth.uid() OR public.is_admin());
CREATE POLICY "NGOs view own verifications" ON public.ngo_verifications FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.ngos WHERE id = ngo_id AND user_id = auth.uid()) OR public.is_admin()
);
CREATE POLICY "Admins manage verifications" ON public.ngo_verifications FOR ALL USING (public.is_admin());

-- Donation policies (No direct donor-to-donor access!)
CREATE POLICY "Donors manage own donations" ON public.donation_requests FOR ALL USING (auth.uid() = donor_id);
CREATE POLICY "Verified NGOs view eligible donations" ON public.donation_requests FOR SELECT USING (public.is_verified_ngo() AND eligibility_passed = TRUE);
CREATE POLICY "Verified NGOs update assigned donations" ON public.donation_requests FOR UPDATE USING (
  public.is_verified_ngo() AND (ngo_id IS NULL OR EXISTS (SELECT 1 FROM public.ngos WHERE id = ngo_id AND user_id = auth.uid()))
);
CREATE POLICY "Admins view all donations" ON public.donation_requests FOR ALL USING (public.is_admin());

CREATE POLICY "View donation history for own or NGO/admin" ON public.donation_status_history FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.donation_requests d WHERE d.id = donation_id AND (d.donor_id = auth.uid() OR public.is_verified_ngo() OR public.is_admin()))
);

-- Admin logs
CREATE POLICY "Admins only activity logs" ON public.admin_activity_logs FOR ALL USING (public.is_admin());

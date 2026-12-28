export type UserRole = 'donor' | 'ngo' | 'admin';

export interface NotificationPreferences {
  inApp: boolean;
  browserPush: boolean;
  expiryAlerts: boolean;
  lowStockAlerts: boolean;
  donationUpdates: boolean;
}

export interface PrivacySettings {
  shareLocationWithVerifiedNgo: boolean;
  anonymizePublicStats: boolean;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  phone: string;
  location: string;
  emergency_contact?: string;
  avatar_url?: string;
  email_verified: boolean;
  status: 'active' | 'suspended';
  notification_preferences: NotificationPreferences;
  privacy_settings: PrivacySettings;
  created_at: string;
}

export type MedicineFrequency = 'Daily' | 'Weekly' | 'Custom';

export interface Medicine {
  id: string;
  user_id: string;
  name: string;
  category: string;
  image_url?: string;
  dosage: string;
  quantity: number;
  unit: string;
  start_date: string;
  end_date?: string | null;
  expiry_date: string;
  frequency: MedicineFrequency;
  times_per_day: number;
  reminder_times: string[];
  additional_instructions?: string;
  doctor_instructions?: string;
  low_stock_threshold: number;
}

export type DoseStatus = 'taken' | 'skipped' | 'missed' | 'upcoming';

export interface MedicationLog {
  id: string;
  medicine_id: string;
  user_id: string;
  scheduled_for: string;
  status: DoseStatus;
  actioned_at: string | null;
  notes?: string;
}

export type NotificationType =
  | 'upcoming_reminder'
  | 'medicine_taken'
  | 'missed_dose'
  | 'low_stock'
  | 'expiry_warning'
  | 'donation_update'
  | 'system';

export interface AppNotification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
}

export type NGOVerificationStatus = 'pending' | 'under_review' | 'verified' | 'rejected';

export interface NGO {
  id: string;
  user_id: string;
  name: string;
  registration_number: string;
  description: string;
  address: string;
  city: string;
  state: string;
  phone: string;
  email: string;
  website?: string;
  accepted_categories: string[];
  verification_status: NGOVerificationStatus;
  verified_at?: string | null;
}

export interface NGOVerification {
  id: string;
  ngo_id: string;
  document_type: string;
  document_url: string;
  pharmacist_license_no?: string;
  submitted_at: string;
  decision: 'pending' | 'approved' | 'rejected';
  review_notes?: string;
  reviewed_at?: string | null;
}

export type DonationStatus =
  | 'Pending Review'
  | 'Under Verification'
  | 'Approved'
  | 'Collection Scheduled'
  | 'Collected'
  | 'Rejected';

export type PackagingCondition =
  | 'Sealed / Unopened'
  | 'Intact Blister Pack'
  | 'Damaged / Opened';

export interface DonationRequest {
  id: string;
  donor_id: string;
  donor_name: string;
  ngo_id: string | null;
  ngo_name: string;
  medicine_name: string;
  manufacturer: string;
  category: string;
  available_quantity: number;
  expiry_date: string;
  batch_number?: string;
  packaging_condition: PackagingCondition;
  storage_info: string;
  image_urls: string[];
  pickup_location: string;
  contact_details: string;
  eligibility_passed: boolean;
  status: DonationStatus;
  collection_date?: string | null;
  rejection_reason?: string | null;
  reported?: boolean;
  report_reason?: string | null;
  created_at: string;
  updated_at: string;
}

export interface DonationStatusHistoryItem {
  id: string;
  donation_id: string;
  status: DonationStatus | string;
  notes: string;
  created_at: string;
}

export interface AdminActivityLog {
  id: string;
  admin_id: string;
  action: string;
  target_type: string;
  target_id: string | null;
  details: Record<string, unknown>;
  created_at: string;
}

export interface ImpactStats {
  totalMedicinesDonated: number;
  verifiedNgoPartners: number;
  successfulDonationRequests: number;
  medicinesSavedFromWastage: number;
}

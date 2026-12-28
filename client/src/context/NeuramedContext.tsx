import React, { createContext, useContext, useEffect, useState } from 'react';
import type {
  AdminActivityLog,
  AppNotification,
  DonationRequest,
  DonationStatus,
  DonationStatusHistoryItem,
  ImpactStats,
  MedicationLog,
  Medicine,
  NGO,
  NGOVerification,
  UserProfile,
  UserRole,
} from '../types';
import {
  SEED_ADMIN_LOGS,
  SEED_DONATION_HISTORY,
  SEED_DONATIONS,
  SEED_LOGS,
  SEED_MEDICINES,
  SEED_NGO_VERIFICATIONS,
  SEED_NGOS,
  SEED_NOTIFICATIONS,
  SEED_USERS,
} from '../data/seedData';
import { ToastContainer, type ToastItem } from '../components/ui/Primitives';

interface NeuramedContextValue {
  darkMode: boolean;
  toggleDarkMode: () => void;
  isDemoMode: boolean;
  currentUser: UserProfile | null;
  users: UserProfile[];
  medicines: Medicine[];
  logs: MedicationLog[];
  notifications: AppNotification[];
  ngos: NGO[];
  verifications: NGOVerification[];
  donations: DonationRequest[];
  donationHistory: DonationStatusHistoryItem[];
  adminLogs: AdminActivityLog[];
  impactStats: ImpactStats;
  notify: (toast: Omit<ToastItem, 'id'>) => void;

  // Auth
  login: (email: string, password?: string) => { ok: boolean; error?: string; user?: UserProfile };
  loginAsDemoRole: (role: UserRole | 'pending_ngo') => UserProfile;
  signup: (payload: {
    full_name: string;
    email: string;
    role: 'donor' | 'ngo';
    phone: string;
    location: string;
    ngoDetails?: {
      ngoName: string;
      registrationNumber: string;
      address: string;
      city: string;
      state: string;
      pharmacistLicenseNo: string;
      documentName: string;
    };
  }) => UserProfile;
  logout: () => void;
  verifyEmail: (email: string) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;

  // Medicines & Reminders
  addMedicine: (med: Omit<Medicine, 'id' | 'user_id'>) => void;
  updateMedicine: (id: string, updates: Partial<Medicine>) => void;
  deleteMedicine: (id: string) => void;
  actionDose: (logId: string, status: 'taken' | 'skipped') => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  requestBrowserNotifications: () => Promise<void>;
  sendTestBrowserNotification: () => void;

  // Donations & NGO
  submitDonation: (
    payload: Omit<
      DonationRequest,
      'id' | 'donor_id' | 'donor_name' | 'eligibility_passed' | 'status' | 'created_at' | 'updated_at'
    >
  ) => { ok: boolean; error?: string };
  updateDonationStatus: (
    id: string,
    status: DonationStatus,
    notes?: string,
    collectionDate?: string,
    rejectionReason?: string
  ) => void;
  reportDonation: (id: string, reason: string) => void;

  // Admin
  verifyNgo: (ngoId: string, decision: 'approved' | 'rejected', notes: string) => void;
  toggleUserStatus: (userId: string) => void;
  broadcastNotification: (title: string, message: string) => void;
}

const NeuramedContext = createContext<NeuramedContextValue | null>(null);

export function NeuramedProvider({ children }: { children: React.ReactNode }) {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('neuramed_dark') === 'true';
  });
  const [isDemoMode] = useState<boolean>(true);
  const [users, setUsers] = useState<UserProfile[]>(SEED_USERS);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('neuramed_user_id');
    return saved ? SEED_USERS.find((u) => u.id === saved) || null : null;
  });
  const [medicines, setMedicines] = useState<Medicine[]>(SEED_MEDICINES);
  const [logs, setLogs] = useState<MedicationLog[]>(SEED_LOGS);
  const [notifications, setNotifications] = useState<AppNotification[]>(SEED_NOTIFICATIONS);
  const [ngos, setNgos] = useState<NGO[]>(SEED_NGOS);
  const [verifications, setVerifications] = useState<NGOVerification[]>(SEED_NGO_VERIFICATIONS);
  const [donations, setDonations] = useState<DonationRequest[]>(SEED_DONATIONS);
  const [donationHistory, setDonationHistory] = useState<DonationStatusHistoryItem[]>(SEED_DONATION_HISTORY);
  const [adminLogs, setAdminLogs] = useState<AdminActivityLog[]>(SEED_ADMIN_LOGS);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('neuramed_dark', String(darkMode));
  }, [darkMode]);

  // Attempt optional background sync with Express API if running
  useEffect(() => {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    fetch(`${apiUrl}/health`)
      .then((r) => r.json())
      .then(() => {
        // Backend is reachable; keep state synchronized
      })
      .catch(() => {
        // Running smoothly in client demo mode
      });
  }, []);

  const notify = (toast: Omit<ToastItem, 'id'>) => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  };

  const toggleDarkMode = () => setDarkMode((d) => !d);

  const login = (email: string) => {
    const found = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!found) {
      return { ok: false, error: 'No account found with that email. Try a Demo Quick-Login below.' };
    }
    if (found.status === 'suspended') {
      return { ok: false, error: 'This account has been suspended by an administrator.' };
    }
    setCurrentUser(found);
    localStorage.setItem('neuramed_user_id', found.id);
    notify({ type: 'success', title: `Welcome back, ${found.full_name}` });
    return { ok: true, user: found };
  };

  const loginAsDemoRole = (role: UserRole | 'pending_ngo') => {
    let target: UserProfile;
    if (role === 'donor') target = users.find((u) => u.id === 'u-donor-1') || users[0];
    else if (role === 'ngo') target = users.find((u) => u.id === 'u-ngo-1') || users[1];
    else if (role === 'pending_ngo') target = users.find((u) => u.id === 'u-ngo-2') || users[2];
    else target = users.find((u) => u.role === 'admin') || users[3];

    setCurrentUser(target);
    localStorage.setItem('neuramed_user_id', target.id);
    notify({
      type: 'info',
      title: 'Demo Session Active',
      message: `Signed in as ${target.full_name} (${target.role.toUpperCase()})`,
    });
    return target;
  };

  const signup: NeuramedContextValue['signup'] = (payload) => {
    const newId = `u-${Date.now()}`;
    const newUser: UserProfile = {
      id: newId,
      email: payload.email,
      full_name: payload.full_name,
      role: payload.role,
      phone: payload.phone,
      location: payload.location,
      email_verified: false,
      status: 'active',
      notification_preferences: {
        inApp: true,
        browserPush: false,
        expiryAlerts: true,
        lowStockAlerts: true,
        donationUpdates: true,
      },
      privacy_settings: {
        shareLocationWithVerifiedNgo: true,
        anonymizePublicStats: true,
      },
      created_at: new Date().toISOString(),
    };
    setUsers((prev) => [...prev, newUser]);

    if (payload.role === 'ngo' && payload.ngoDetails) {
      const ngoId = `ngo-${Date.now()}`;
      const newNgo: NGO = {
        id: ngoId,
        user_id: newId,
        name: payload.ngoDetails.ngoName,
        registration_number: payload.ngoDetails.registrationNumber,
        description: 'Newly registered healthcare NGO awaiting administrator verification.',
        address: payload.ngoDetails.address,
        city: payload.ngoDetails.city,
        state: payload.ngoDetails.state,
        phone: payload.phone,
        email: payload.email,
        accepted_categories: ['General', 'Analgesics', 'Supplements'],
        verification_status: 'pending',
        verified_at: null,
      };
      setNgos((prev) => [...prev, newNgo]);
      setVerifications((prev) => [
        ...prev,
        {
          id: `ver-${Date.now()}`,
          ngo_id: ngoId,
          document_type: 'NGO Registration & Pharmacist License',
          document_url: payload.ngoDetails?.documentName || 'uploaded-verification.pdf',
          pharmacist_license_no: payload.ngoDetails?.pharmacistLicenseNo,
          submitted_at: new Date().toISOString(),
          decision: 'pending',
        },
      ]);
    }

    setCurrentUser(newUser);
    localStorage.setItem('neuramed_user_id', newUser.id);
    notify({
      type: 'success',
      title: 'Account Created (Demo Mode)',
      message: payload.role === 'ngo' ? 'Your NGO application is pending admin verification.' : 'Welcome to Neuramed!',
    });
    return newUser;
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('neuramed_user_id');
    notify({ type: 'info', title: 'Signed out successfully' });
  };

  const verifyEmail = (email: string) => {
    setUsers((prev) => prev.map((u) => (u.email === email ? { ...u, email_verified: true } : u)));
    if (currentUser?.email === email) {
      setCurrentUser((prev) => (prev ? { ...prev, email_verified: true } : null));
    }
    notify({ type: 'success', title: 'Email Verified', message: 'Your email address is now verified.' });
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...updates };
    setCurrentUser(updated);
    setUsers((prev) => prev.map((u) => (u.id === currentUser.id ? updated : u)));
    notify({ type: 'success', title: 'Profile Updated', message: 'Your preferences have been saved.' });
  };

  const addMedicine = (med: Omit<Medicine, 'id' | 'user_id'>) => {
    const userId = currentUser?.id || 'u-donor-1';
    const newMed: Medicine = { ...med, id: `m-${Date.now()}`, user_id: userId };
    setMedicines((prev) => [newMed, ...prev]);

    const todayStr = new Date().toISOString().split('T')[0];
    const newLogs: MedicationLog[] = med.reminder_times.map((t, idx) => ({
      id: `log-${Date.now()}-${idx}`,
      medicine_id: newMed.id,
      user_id: userId,
      scheduled_for: `${todayStr}T${t}:00`,
      status: 'upcoming',
      actioned_at: null,
      notes: '',
    }));
    setLogs((prev) => [...newLogs, ...prev]);

    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        user_id: userId,
        type: 'upcoming_reminder',
        title: `Schedule Created: ${med.name}`,
        message: `Reminders set for ${med.reminder_times.join(', ')} (${med.frequency}).`,
        read: false,
        created_at: new Date().toISOString(),
      },
      ...prev,
    ]);
    notify({ type: 'success', title: 'Medicine Added', message: `${med.name} and reminders have been saved.` });
  };

  const updateMedicine = (id: string, updates: Partial<Medicine>) => {
    setMedicines((prev) => prev.map((m) => (m.id === id ? { ...m, ...updates } : m)));
    notify({ type: 'success', title: 'Medicine Updated' });
  };

  const deleteMedicine = (id: string) => {
    setMedicines((prev) => prev.filter((m) => m.id !== id));
    setLogs((prev) => prev.filter((l) => l.medicine_id !== id));
    notify({ type: 'info', title: 'Medicine Removed' });
  };

  const actionDose = (logId: string, status: 'taken' | 'skipped') => {
    const target = logs.find((l) => l.id === logId);
    if (!target) return;
    const med = medicines.find((m) => m.id === target.medicine_id);

    setLogs((prev) =>
      prev.map((l) =>
        l.id === logId
          ? {
              ...l,
              status,
              actioned_at: new Date().toISOString(),
              notes:
                status === 'skipped'
                  ? 'Dose skipped. Follow your doctor or pharmacist instructions.'
                  : 'Marked as taken',
            }
          : l
      )
    );

    if (status === 'taken' && med) {
      const nextQty = Math.max(0, med.quantity - 1);
      setMedicines((prev) => prev.map((m) => (m.id === med.id ? { ...m, quantity: nextQty } : m)));

      setNotifications((prev) => [
        {
          id: `n-${Date.now()}-t`,
          user_id: med.user_id,
          type: 'medicine_taken',
          title: `Dose Recorded: ${med.name}`,
          message: `Marked as taken. ${nextQty} ${med.unit} remaining.`,
          read: false,
          created_at: new Date().toISOString(),
        },
        ...(nextQty <= med.low_stock_threshold
          ? [
              {
                id: `n-${Date.now()}-ls`,
                user_id: med.user_id,
                type: 'low_stock' as const,
                title: `Low Stock Alert: ${med.name}`,
                message: `Only ${nextQty} ${med.unit} left in your inventory.`,
                read: false,
                created_at: new Date().toISOString(),
              },
            ]
          : []),
        ...prev,
      ]);
      notify({ type: 'success', title: `Marked ${med.name} as Taken` });
    } else if (status === 'skipped' && med) {
      notify({
        type: 'warning',
        title: `Skipped ${med.name}`,
        message: 'Never double-dose on your own. Consult your doctor or pharmacist if unsure.',
      });
    }
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const requestBrowserNotifications = async () => {
    if (!('Notification' in window)) {
      notify({ type: 'warning', title: 'Browser notifications not supported in this browser' });
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      updateProfile({
        notification_preferences: {
          ...(currentUser?.notification_preferences || {
            inApp: true,
            browserPush: true,
            expiryAlerts: true,
            lowStockAlerts: true,
            donationUpdates: true,
          }),
          browserPush: true,
        },
      });
      new Notification('Neuramed Reminders Enabled', {
        body: 'You will receive timely medication and expiry alerts.',
      });
    } else {
      notify({ type: 'warning', title: 'Notification permission was not granted' });
    }
  };

  const sendTestBrowserNotification = () => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Neuramed Medication Reminder', {
        body: 'Time for your scheduled dose. Open Neuramed to mark as Taken or Skipped.',
      });
      notify({ type: 'success', title: 'Browser notification sent' });
    } else {
      notify({
        type: 'info',
        title: 'In-App Demo Reminder',
        message: 'Enable browser notifications first to receive native OS alerts.',
      });
    }
  };

  const submitDonation: NeuramedContextValue['submitDonation'] = (payload) => {
    const exp = new Date(payload.expiry_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (isNaN(exp.getTime()) || exp <= today) {
      return {
        ok: false,
        error: 'Safety Policy: Expired medicines can never be listed or accepted for donation.',
      };
    }
    if (payload.packaging_condition === 'Damaged / Opened') {
      return {
        ok: false,
        error: 'Safety Policy: Medicines with damaged or opened packaging are ineligible for donation.',
      };
    }

    const newDon: DonationRequest = {
      ...payload,
      id: `don-${Date.now()}`,
      donor_id: currentUser?.id || 'u-donor-1',
      donor_name: currentUser?.full_name || 'Aarav Sharma',
      eligibility_passed: true,
      status: 'Pending Review',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setDonations((prev) => [newDon, ...prev]);
    setDonationHistory((prev) => [
      {
        id: `dh-${Date.now()}`,
        donation_id: newDon.id,
        status: 'Pending Review',
        notes: 'Submitted by donor. Automated safety check passed; forwarded to verified NGO for pharmacist review.',
        created_at: new Date().toISOString(),
      },
      ...prev,
    ]);
    notify({
      type: 'success',
      title: 'Donation Request Submitted',
      message: `${payload.medicine_name} forwarded to ${payload.ngo_name} for verification.`,
    });
    return { ok: true };
  };

  const updateDonationStatus = (
    id: string,
    status: DonationStatus,
    notes?: string,
    collectionDate?: string,
    rejectionReason?: string
  ) => {
    setDonations((prev) =>
      prev.map((d) =>
        d.id === id
          ? {
              ...d,
              status,
              collection_date: collectionDate ?? d.collection_date,
              rejection_reason: rejectionReason ?? d.rejection_reason,
              updated_at: new Date().toISOString(),
            }
          : d
      )
    );
    setDonationHistory((prev) => [
      {
        id: `dh-${Date.now()}`,
        donation_id: id,
        status,
        notes: notes || `Status updated to ${status}`,
        created_at: new Date().toISOString(),
      },
      ...prev,
    ]);
    const don = donations.find((d) => d.id === id);
    if (don) {
      setNotifications((prev) => [
        {
          id: `n-${Date.now()}`,
          user_id: don.donor_id,
          type: 'donation_update',
          title: `Donation ${status}: ${don.medicine_name}`,
          message: notes || `Your donation status changed to ${status}.`,
          read: false,
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);
    }
    notify({ type: 'success', title: `Donation marked as ${status}` });
  };

  const reportDonation = (id: string, reason: string) => {
    setDonations((prev) =>
      prev.map((d) => (d.id === id ? { ...d, reported: true, report_reason: reason } : d))
    );
    notify({ type: 'warning', title: 'Listing Flagged for Admin Review' });
  };

  const verifyNgo = (ngoId: string, decision: 'approved' | 'rejected', notes: string) => {
    setNgos((prev) =>
      prev.map((n) =>
        n.id === ngoId
          ? {
              ...n,
              verification_status: decision === 'approved' ? 'verified' : 'rejected',
              verified_at: decision === 'approved' ? new Date().toISOString() : null,
            }
          : n
      )
    );
    setVerifications((prev) =>
      prev.map((v) =>
        v.ngo_id === ngoId
          ? { ...v, decision, review_notes: notes, reviewed_at: new Date().toISOString() }
          : v
      )
    );
    const ngo = ngos.find((n) => n.id === ngoId);
    setAdminLogs((prev) => [
      {
        id: `al-${Date.now()}`,
        admin_id: currentUser?.id || 'u-admin-1',
        action: decision === 'approved' ? 'APPROVED_NGO_VERIFICATION' : 'REJECTED_NGO_VERIFICATION',
        target_type: 'ngo',
        target_id: ngoId,
        details: { ngo_name: ngo?.name, notes },
        created_at: new Date().toISOString(),
      },
      ...prev,
    ]);
    notify({
      type: decision === 'approved' ? 'success' : 'warning',
      title: `NGO ${decision === 'approved' ? 'Verified' : 'Rejected'}`,
      message: ngo?.name,
    });
  };

  const toggleUserStatus = (userId: string) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, status: u.status === 'active' ? 'suspended' : 'active' } : u
      )
    );
    notify({ type: 'info', title: 'User account status updated' });
  };

  const broadcastNotification = (title: string, message: string) => {
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        user_id: 'u-donor-1',
        type: 'system',
        title,
        message,
        read: false,
        created_at: new Date().toISOString(),
      },
      ...prev,
    ]);
    setAdminLogs((prev) => [
      {
        id: `al-${Date.now()}`,
        admin_id: currentUser?.id || 'u-admin-1',
        action: 'PUBLISHED_PLATFORM_NOTICE',
        target_type: 'system',
        target_id: null,
        details: { title, message },
        created_at: new Date().toISOString(),
      },
      ...prev,
    ]);
    notify({ type: 'success', title: 'Platform Notification Broadcasted' });
  };

  // Dynamic impact statistics derived from store
  const verifiedNgoCount = ngos.filter((n) => n.verification_status === 'verified').length;
  const collectedCount = donations.filter((d) => d.status === 'Collected').length;
  const donatedUnits = donations
    .filter((d) => ['Approved', 'Collection Scheduled', 'Collected'].includes(d.status))
    .reduce((sum, d) => sum + d.available_quantity, 0);

  const impactStats: ImpactStats = {
    totalMedicinesDonated: 1420 + donatedUnits,
    verifiedNgoPartners: 18 + verifiedNgoCount,
    successfulDonationRequests: 310 + collectedCount,
    medicinesSavedFromWastage: 1850 + donatedUnits,
  };

  return (
    <NeuramedContext.Provider
      value={{
        darkMode,
        toggleDarkMode,
        isDemoMode,
        currentUser,
        users,
        medicines,
        logs,
        notifications,
        ngos,
        verifications,
        donations,
        donationHistory,
        adminLogs,
        impactStats,
        notify,
        login,
        loginAsDemoRole,
        signup,
        logout,
        verifyEmail,
        updateProfile,
        addMedicine,
        updateMedicine,
        deleteMedicine,
        actionDose,
        markNotificationRead,
        markAllNotificationsRead,
        requestBrowserNotifications,
        sendTestBrowserNotification,
        submitDonation,
        updateDonationStatus,
        reportDonation,
        verifyNgo,
        toggleUserStatus,
        broadcastNotification,
      }}
    >
      {children}
      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </NeuramedContext.Provider>
  );
}

export function useNeuramed() {
  const ctx = useContext(NeuramedContext);
  if (!ctx) throw new Error('useNeuramed must be used within NeuramedProvider');
  return ctx;
}

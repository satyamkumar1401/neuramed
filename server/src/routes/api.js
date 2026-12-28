import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { demoStore } from '../data/demoStore.js';
import { isSupabaseConfigured } from '../config/supabase.js';

const router = express.Router();

// Health & Mode check
router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Neuramed API',
    demoMode: !isSupabaseConfigured,
    timestamp: new Date().toISOString(),
  });
});

// Dynamic Impact Statistics (Database/Store-driven)
router.get('/impact-stats', (_req, res) => {
  const verifiedNgos = demoStore.ngos.filter((n) => n.verification_status === 'verified').length;
  const collectedDonations = demoStore.donation_requests.filter((d) => d.status === 'Collected');
  const approvedOrCollected = demoStore.donation_requests.filter((d) =>
    ['Approved', 'Collection Scheduled', 'Collected'].includes(d.status)
  );
  const totalUnitsDonated = approvedOrCollected.reduce((acc, d) => acc + Number(d.available_quantity || 0), 0);

  res.json({
    isDemoData: !isSupabaseConfigured,
    stats: {
      totalMedicinesDonated: 1420 + totalUnitsDonated,
      verifiedNgoPartners: 18 + verifiedNgos,
      successfulDonationRequests: 310 + collectedDonations.length,
      medicinesSavedFromWastage: 1850 + totalUnitsDonated,
    },
  });
});

// Medicines CRUD
router.get('/medicines', (req, res) => {
  const { userId } = req.query;
  const list = userId
    ? demoStore.medicines.filter((m) => m.user_id === userId)
    : demoStore.medicines;
  res.json({ medicines: list });
});

router.post('/medicines', (req, res) => {
  const payload = req.body;
  if (!payload.name || !payload.expiry_date || !payload.dosage) {
    return res.status(400).json({ error: 'Medicine name, dosage, and expiry date are required.' });
  }
  const newMed = {
    id: uuidv4(),
    user_id: payload.user_id || 'u-donor-1',
    name: payload.name,
    category: payload.category || 'General',
    image_url: payload.image_url || '',
    dosage: payload.dosage,
    quantity: Number(payload.quantity ?? 10),
    unit: payload.unit || 'tablets',
    start_date: payload.start_date || new Date().toISOString().split('T')[0],
    end_date: payload.end_date || null,
    expiry_date: payload.expiry_date,
    frequency: payload.frequency || 'Daily',
    times_per_day: Number(payload.times_per_day || 1),
    reminder_times: Array.isArray(payload.reminder_times) ? payload.reminder_times : ['08:00'],
    additional_instructions: payload.additional_instructions || '',
    doctor_instructions: payload.doctor_instructions || '',
    low_stock_threshold: Number(payload.low_stock_threshold ?? 5),
  };
  demoStore.medicines.unshift(newMed);

  // Auto-generate today's upcoming reminder logs
  const todayStr = new Date().toISOString().split('T')[0];
  newMed.reminder_times.forEach((time) => {
    demoStore.medication_logs.push({
      id: uuidv4(),
      medicine_id: newMed.id,
      user_id: newMed.user_id,
      scheduled_for: `${todayStr}T${time}:00`,
      status: 'upcoming',
      actioned_at: null,
      notes: '',
    });
  });

  res.status(201).json({ medicine: newMed });
});

router.put('/medicines/:id', (req, res) => {
  const idx = demoStore.medicines.findIndex((m) => m.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Medicine not found.' });
  demoStore.medicines[idx] = { ...demoStore.medicines[idx], ...req.body };
  res.json({ medicine: demoStore.medicines[idx] });
});

router.delete('/medicines/:id', (req, res) => {
  const idx = demoStore.medicines.findIndex((m) => m.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Medicine not found.' });
  demoStore.medicines.splice(idx, 1);
  demoStore.medication_logs = demoStore.medication_logs.filter((l) => l.medicine_id !== req.params.id);
  res.json({ deleted: true });
});

// Medication Logs & Dose Actions
router.get('/logs', (req, res) => {
  const { userId } = req.query;
  const logs = userId
    ? demoStore.medication_logs.filter((l) => l.user_id === userId)
    : demoStore.medication_logs;
  res.json({ logs });
});

router.post('/logs/:id/action', (req, res) => {
  const { status } = req.body;
  if (!['taken', 'skipped', 'missed'].includes(status)) {
    return res.status(400).json({ error: 'Invalid dose status.' });
  }
  const log = demoStore.medication_logs.find((l) => l.id === req.params.id);
  if (!log) return res.status(404).json({ error: 'Schedule log not found.' });

  log.status = status;
  log.actioned_at = new Date().toISOString();

  if (status === 'taken') {
    const med = demoStore.medicines.find((m) => m.id === log.medicine_id);
    if (med && med.quantity > 0) {
      med.quantity -= 1;
      if (med.quantity <= med.low_stock_threshold) {
        demoStore.notifications.unshift({
          id: uuidv4(),
          user_id: med.user_id,
          type: 'low_stock',
          title: `Low Stock Alert: ${med.name}`,
          message: `Only ${med.quantity} ${med.unit} remaining.`,
          read: false,
          created_at: new Date().toISOString(),
        });
      }
    }
  }

  res.json({ log });
});

// Notifications
router.get('/notifications', (req, res) => {
  const { userId } = req.query;
  const list = userId
    ? demoStore.notifications.filter((n) => n.user_id === userId)
    : demoStore.notifications;
  res.json({ notifications: list });
});

router.patch('/notifications/:id/read', (req, res) => {
  const item = demoStore.notifications.find((n) => n.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Notification not found.' });
  item.read = true;
  res.json({ notification: item });
});

router.post('/notifications/mark-all-read', (req, res) => {
  const { userId } = req.body;
  demoStore.notifications.forEach((n) => {
    if (!userId || n.user_id === userId) n.read = true;
  });
  res.json({ ok: true });
});

// Donations (Strict safety validation)
router.get('/donations', (req, res) => {
  const { donorId, ngoId } = req.query;
  let list = demoStore.donation_requests;
  if (donorId) list = list.filter((d) => d.donor_id === donorId);
  if (ngoId) list = list.filter((d) => d.ngo_id === ngoId || d.ngo_id === null);
  res.json({ donations: list, history: demoStore.donation_status_history });
});

router.post('/donations', (req, res) => {
  const payload = req.body;
  const expDate = new Date(payload.expiry_date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (isNaN(expDate.getTime()) || expDate <= today) {
    return res.status(400).json({
      error: 'Safety Policy Violation: Expired medicines cannot be listed or accepted for donation.',
    });
  }
  if (payload.packaging_condition === 'Damaged / Opened') {
    return res.status(400).json({
      error: 'Safety Policy Violation: Medicines with damaged or opened packaging are ineligible for donation.',
    });
  }

  const ngo = demoStore.ngos.find((n) => n.id === payload.ngo_id && n.verification_status === 'verified');

  const newDonation = {
    id: uuidv4(),
    donor_id: payload.donor_id || 'u-donor-1',
    donor_name: payload.donor_name || 'Aarav Sharma',
    ngo_id: ngo ? ngo.id : null,
    ngo_name: ngo ? ngo.name : 'Pending NGO Assignment',
    medicine_name: payload.medicine_name,
    manufacturer: payload.manufacturer,
    category: payload.category || 'General',
    available_quantity: Number(payload.available_quantity),
    expiry_date: payload.expiry_date,
    batch_number: payload.batch_number || '',
    packaging_condition: payload.packaging_condition,
    storage_info: payload.storage_info,
    image_urls: payload.image_urls || [],
    pickup_location: payload.pickup_location,
    contact_details: payload.contact_details,
    eligibility_passed: true,
    status: 'Pending Review',
    collection_date: null,
    rejection_reason: null,
    reported: false,
    report_reason: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  demoStore.donation_requests.unshift(newDonation);
  demoStore.donation_status_history.unshift({
    id: uuidv4(),
    donation_id: newDonation.id,
    status: 'Pending Review',
    notes: 'Submitted by donor. Automated safety pre-check passed; awaiting verified NGO & pharmacist review.',
    created_at: new Date().toISOString(),
  });

  res.status(201).json({ donation: newDonation });
});

router.patch('/donations/:id/status', (req, res) => {
  const { status, notes, collection_date, rejection_reason, ngo_id, ngo_name } = req.body;
  const validStatuses = [
    'Pending Review',
    'Under Verification',
    'Approved',
    'Collection Scheduled',
    'Collected',
    'Rejected',
  ];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid donation status.' });
  }

  const donation = demoStore.donation_requests.find((d) => d.id === req.params.id);
  if (!donation) return res.status(404).json({ error: 'Donation request not found.' });

  donation.status = status;
  donation.updated_at = new Date().toISOString();
  if (collection_date) donation.collection_date = collection_date;
  if (rejection_reason) donation.rejection_reason = rejection_reason;
  if (ngo_id) donation.ngo_id = ngo_id;
  if (ngo_name) donation.ngo_name = ngo_name;

  demoStore.donation_status_history.unshift({
    id: uuidv4(),
    donation_id: donation.id,
    status,
    notes: notes || `Status updated to ${status}`,
    created_at: new Date().toISOString(),
  });

  demoStore.notifications.unshift({
    id: uuidv4(),
    user_id: donation.donor_id,
    type: 'donation_update',
    title: `Donation ${status}: ${donation.medicine_name}`,
    message: notes || `Your donation request is now ${status}.`,
    read: false,
    created_at: new Date().toISOString(),
  });

  res.json({ donation });
});

// NGOs
router.get('/ngos', (_req, res) => {
  res.json({ ngos: demoStore.ngos, verifications: demoStore.ngo_verifications });
});

router.patch('/ngos/:id/verify', (req, res) => {
  const { decision, review_notes, admin_id } = req.body;
  const ngo = demoStore.ngos.find((n) => n.id === req.params.id);
  if (!ngo) return res.status(404).json({ error: 'NGO not found.' });

  ngo.verification_status = decision === 'approved' ? 'verified' : 'rejected';
  ngo.verified_at = decision === 'approved' ? new Date().toISOString() : null;

  const ver = demoStore.ngo_verifications.find((v) => v.ngo_id === ngo.id);
  if (ver) {
    ver.decision = decision;
    ver.review_notes = review_notes || '';
    ver.reviewed_at = new Date().toISOString();
  }

  demoStore.admin_activity_logs.unshift({
    id: uuidv4(),
    admin_id: admin_id || 'u-admin-1',
    action: decision === 'approved' ? 'APPROVED_NGO_VERIFICATION' : 'REJECTED_NGO_VERIFICATION',
    target_type: 'ngo',
    target_id: ngo.id,
    details: { ngo_name: ngo.name, review_notes },
    created_at: new Date().toISOString(),
  });

  res.json({ ngo });
});

// Admin Overview & Controls
router.get('/admin/overview', (_req, res) => {
  res.json({
    users: demoStore.users,
    ngos: demoStore.ngos,
    verifications: demoStore.ngo_verifications,
    donations: demoStore.donation_requests,
    activityLogs: demoStore.admin_activity_logs,
  });
});

router.patch('/admin/users/:id/status', (req, res) => {
  const { status } = req.body;
  const user = demoStore.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found.' });
  user.status = status;
  demoStore.admin_activity_logs.unshift({
    id: uuidv4(),
    admin_id: 'u-admin-1',
    action: status === 'suspended' ? 'SUSPENDED_USER' : 'REACTIVATED_USER',
    target_type: 'user',
    target_id: user.id,
    details: { email: user.email },
    created_at: new Date().toISOString(),
  });
  res.json({ user });
});

export default router;

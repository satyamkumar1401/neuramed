import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, HeartHandshake, ShieldCheck } from 'lucide-react';
import { Button, Card } from '../../components/ui/Primitives';
import { useNeuramed } from '../../context/NeuramedContext';
import type { PackagingCondition } from '../../types';

const CATEGORIES = [
  'Analgesics',
  'Antibiotics',
  'Chronic Care',
  'Cardiovascular',
  'Supplements',
  'Allergy & Respiratory',
  'General',
];

export default function DonateMedicinePage() {
  const { ngos, currentUser, submitDonation } = useNeuramed();
  const navigate = useNavigate();

  const verifiedNgos = ngos.filter((n) => n.verification_status === 'verified');

  const [medicineName, setMedicineName] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [category, setCategory] = useState('General');
  const [quantity, setQuantity] = useState(10);
  const [expiryDate, setExpiryDate] = useState('');
  const [batchNumber, setBatchNumber] = useState('');
  const [packaging, setPackaging] = useState<PackagingCondition>('Sealed / Unopened');
  const [storageInfo, setStorageInfo] = useState('Stored in cool, dry place below 25°C');
  const [imageUrl, setImageUrl] = useState('');
  const [pickupLocation, setPickupLocation] = useState(currentUser?.location || '');
  const [contactDetails, setContactDetails] = useState(currentUser?.phone || '');
  const [ngoId, setNgoId] = useState(verifiedNgos[0]?.id || '');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const selectedNgo = verifiedNgos.find((n) => n.id === ngoId);
    const res = submitDonation({
      ngo_id: selectedNgo ? selectedNgo.id : null,
      ngo_name: selectedNgo ? selectedNgo.name : 'Pending NGO Assignment',
      medicine_name: medicineName,
      manufacturer,
      category,
      available_quantity: Number(quantity),
      expiry_date: expiryDate,
      batch_number: batchNumber,
      packaging_condition: packaging,
      storage_info: storageInfo,
      image_urls: imageUrl ? [imageUrl] : [],
      pickup_location: pickupLocation,
      contact_details: contactDetails,
    });

    if (!res.ok) {
      setError(res.error || 'Submission failed eligibility check.');
      return;
    }
    navigate('/dashboard/donations');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Donate Eligible Unused Medicines</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Submit unused, sealed medicines for verification by an authorized NGO &amp; pharmacist.
        </p>
      </div>

      {/* Critical Safety Banner */}
      <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4 text-xs text-teal-900 dark:border-teal-900 dark:bg-teal-950/40 dark:text-teal-200 space-y-1.5">
        <div className="flex items-center gap-2 font-semibold text-sm">
          <ShieldCheck className="h-4 w-4 text-teal-600" />
          Critical Medication Safety &amp; Compliance Policy
        </div>
        <ul className="list-disc pl-5 space-y-1">
          <li>No direct person-to-person transfer is permitted on Neuramed.</li>
          <li>Expired medicines or damaged/opened packages are automatically rejected.</li>
          <li>
            All donations are inspected by a verified NGO and qualified pharmacist before any
            distribution.
          </li>
        </ul>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold mb-1">Medicine Name *</label>
                <input
                  required
                  value={medicineName}
                  onChange={(e) => setMedicineName(e.target.value)}
                  placeholder="e.g. Metformin 500mg"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Manufacturer *</label>
                <input
                  required
                  value={manufacturer}
                  onChange={(e) => setManufacturer(e.target.value)}
                  placeholder="e.g. Cipla / Sun Pharma"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Available Quantity *</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Expiry Date *</label>
                <input
                  type="date"
                  required
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold mb-1">Packaging Condition *</label>
                <select
                  value={packaging}
                  onChange={(e) => setPackaging(e.target.value as PackagingCondition)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                >
                  <option value="Sealed / Unopened">Sealed / Unopened</option>
                  <option value="Intact Blister Pack">Intact Blister Pack</option>
                  <option value="Damaged / Opened">Damaged / Opened (Ineligible)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Batch Number (optional)</label>
                <input
                  value={batchNumber}
                  onChange={(e) => setBatchNumber(e.target.value)}
                  placeholder="e.g. BN-2026-04"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Storage Information *</label>
              <input
                required
                value={storageInfo}
                onChange={(e) => setStorageInfo(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold mb-1">Pickup Location *</label>
                <input
                  required
                  value={pickupLocation}
                  onChange={(e) => setPickupLocation(e.target.value)}
                  placeholder="Full street / neighborhood"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Contact Details *</label>
                <input
                  required
                  value={contactDetails}
                  onChange={(e) => setContactDetails(e.target.value)}
                  placeholder="+91 ..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold mb-1">Select Verified NGO *</label>
                <select
                  value={ngoId}
                  onChange={(e) => setNgoId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                >
                  {verifiedNgos.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.name} ({n.city})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Medicine Image URL (optional)</label>
                <input
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <Button type="submit" className="w-full">
              <HeartHandshake className="h-4 w-4" /> Submit Donation Request
            </Button>
          </form>
        </Card>

        {/* 7-Step Workflow Sidebar */}
        <Card className="p-6 h-fit">
          <h3 className="font-display text-base font-semibold mb-4">7-Step Donation Workflow</h3>
          <ol className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
            {[
              'User submits medicine donation request.',
              'System runs automated expiry & packaging eligibility check.',
              'Request is forwarded to admin-verified NGOs.',
              'NGO pharmacist reviews batch, expiry & storage.',
              'NGO approves or rejects the donation request.',
              'NGO schedules collection & physical inspection.',
              'Donation status updated & receipt generated.',
            ].map((step, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Step {i + 1}:</strong> {step}
                </span>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </div>
  );
}

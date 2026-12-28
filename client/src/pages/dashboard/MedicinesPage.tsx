import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Edit2, Info, Pill, Plus, Search, Trash2 } from 'lucide-react';
import { Badge, Button, Card, ConfirmDialog, EmptyState, Modal } from '../../components/ui/Primitives';
import { useNeuramed } from '../../context/NeuramedContext';
import type { Medicine, MedicineFrequency } from '../../types';
import { formatDate, getExpiryBadgeInfo } from '../../utils/dateUtils';

const CATEGORIES = [
  'Analgesics',
  'Antibiotics',
  'Chronic Care',
  'Cardiovascular',
  'Supplements',
  'Allergy & Respiratory',
  'General',
];

export default function MedicinesPage() {
  const [params] = useSearchParams();
  const { medicines, addMedicine, updateMedicine, deleteMedicine } = useNeuramed();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(params.get('add') === '1');
  const [editingMed, setEditingMed] = useState<Medicine | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Medicine | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [category, setCategory] = useState('General');
  const [imageUrl, setImageUrl] = useState('');
  const [dosage, setDosage] = useState('');
  const [quantity, setQuantity] = useState(10);
  const [unit, setUnit] = useState('tablets');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [frequency, setFrequency] = useState<MedicineFrequency>('Daily');
  const [timesPerDay, setTimesPerDay] = useState(1);
  const [reminderTimesText, setReminderTimesText] = useState('08:00');
  const [additionalInstructions, setAdditionalInstructions] = useState('');
  const [doctorInstructions, setDoctorInstructions] = useState('');

  const openAddModal = () => {
    setEditingMed(null);
    setName('');
    setCategory('General');
    setImageUrl('');
    setDosage('');
    setQuantity(10);
    setUnit('tablets');
    setStartDate(new Date().toISOString().split('T')[0]);
    setEndDate('');
    setExpiryDate('');
    setFrequency('Daily');
    setTimesPerDay(1);
    setReminderTimesText('08:00');
    setAdditionalInstructions('');
    setDoctorInstructions('');
    setModalOpen(true);
  };

  const openEditModal = (med: Medicine) => {
    setEditingMed(med);
    setName(med.name);
    setCategory(med.category);
    setImageUrl(med.image_url || '');
    setDosage(med.dosage);
    setQuantity(med.quantity);
    setUnit(med.unit);
    setStartDate(med.start_date);
    setEndDate(med.end_date || '');
    setExpiryDate(med.expiry_date);
    setFrequency(med.frequency);
    setTimesPerDay(med.times_per_day);
    setReminderTimesText(med.reminder_times.join(', '));
    setAdditionalInstructions(med.additional_instructions || '');
    setDoctorInstructions(med.doctor_instructions || '');
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const reminder_times = reminderTimesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name,
      category,
      image_url: imageUrl,
      dosage,
      quantity: Number(quantity),
      unit,
      start_date: startDate,
      end_date: endDate || null,
      expiry_date: expiryDate,
      frequency,
      times_per_day: Number(timesPerDay),
      reminder_times: reminder_times.length ? reminder_times : ['08:00'],
      additional_instructions: additionalInstructions,
      doctor_instructions: doctorInstructions,
      low_stock_threshold: 5,
    };

    if (editingMed) {
      updateMedicine(editingMed.id, payload);
    } else {
      addMedicine(payload);
    }
    setModalOpen(false);
  };

  const filtered = medicines.filter((m) => {
    const q = search.toLowerCase();
    const matchesSearch =
      m.name.toLowerCase().includes(q) || m.category.toLowerCase().includes(q);
    const matchesCat = categoryFilter === 'All' || m.category === categoryFilter;
    const badge = getExpiryBadgeInfo(m.expiry_date);
    const matchesStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Active' && badge.category === 'safe') ||
      (statusFilter === 'Expiring Soon' &&
        ['expiring_7', 'expiring_15', 'expiring_30'].includes(badge.category)) ||
      (statusFilter === 'Expired' && badge.category === 'expired');
    return matchesSearch && matchesCat && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">My Medicines</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage prescriptions, stock quantities, and reminder schedules.
          </p>
        </div>
        <Button onClick={openAddModal}>
          <Plus className="h-4 w-4" /> Add Medicine
        </Button>
      </div>

      {/* Safety Notice */}
      <div className="flex items-start gap-2.5 rounded-xl border border-teal-200 bg-teal-50/70 p-3.5 text-xs text-teal-900 dark:border-teal-900 dark:bg-teal-950/40 dark:text-teal-200">
        <Info className="h-4 w-4 shrink-0 mt-0.5 text-teal-600" />
        <span>
          <strong>Medication Safety:</strong> Neuramed is a personal medicine management tool, not
          a medical diagnosis or prescription platform. Never alter your dosage or schedule without
          consulting your doctor or pharmacist.
        </span>
      </div>

      {/* Search & Filters */}
      <Card className="p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search medicines..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active (Green)</option>
          <option value="Expiring Soon">Expiring Soon (Orange)</option>
          <option value="Expired">Expired (Red)</option>
        </select>
      </Card>

      {/* Medicine Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Pill className="h-6 w-6" />}
          title="No medicines found"
          description="Try adjusting your search/filters or add a new medicine to your tracker."
          action={
            <Button onClick={openAddModal}>
              <Plus className="h-4 w-4" /> Add Medicine
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((med) => {
            const expBadge = getExpiryBadgeInfo(med.expiry_date);
            const isLowStock = med.quantity <= med.low_stock_threshold;
            return (
              <Card key={med.id} className="p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <Badge variant="default">{med.category}</Badge>
                    <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${expBadge.colorClass}`}>
                      {expBadge.label}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-semibold">{med.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{med.dosage}</p>

                  <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 text-xs">
                    <div>
                      <span className="text-slate-400 block">Remaining Stock</span>
                      <span className={`font-semibold ${isLowStock ? 'text-orange-600' : ''}`}>
                        {med.quantity} {med.unit} {isLowStock && '(Low)'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Next Reminder</span>
                      <span className="font-semibold text-blue-600 dark:text-blue-400">
                        {med.reminder_times[0] || '—'} ({med.frequency})
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Expiry Date</span>
                      <span className="font-medium">{formatDate(med.expiry_date)}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Schedule</span>
                      <span className="font-medium">{med.times_per_day}x / day</span>
                    </div>
                  </div>

                  {med.doctor_instructions && (
                    <p className="mt-3 text-xs text-slate-500 italic">
                      &ldquo;{med.doctor_instructions}&rdquo;
                    </p>
                  )}
                </div>

                <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
                  <Button variant="ghost" size="sm" onClick={() => openEditModal(med)}>
                    <Edit2 className="h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                    onClick={() => setDeleteTarget(med)}
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingMed ? `Edit ${editingMed.name}` : 'Add New Medicine'}
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold mb-1">Medicine Name *</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Paracetamol 500mg"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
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
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <label className="block text-xs font-semibold mb-1">Dosage Info *</label>
              <input
                required
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                placeholder="1 tablet"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Quantity *</label>
              <input
                type="number"
                min={0}
                required
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Unit</label>
              <input
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="tablets / ml"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Start Date *</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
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

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Frequency</label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as MedicineFrequency)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
              >
                <option value="Daily">Daily</option>
                <option value="Weekly">Weekly</option>
                <option value="Custom">Custom</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Times Per Day</label>
              <input
                type="number"
                min={1}
                max={6}
                value={timesPerDay}
                onChange={(e) => setTimesPerDay(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Reminder Times (24h)</label>
              <input
                value={reminderTimesText}
                onChange={(e) => setReminderTimesText(e.target.value)}
                placeholder="08:00, 20:00"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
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

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold mb-1">Additional Instructions</label>
              <input
                value={additionalInstructions}
                onChange={(e) => setAdditionalInstructions(e.target.value)}
                placeholder="Take after meals"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Doctor&apos;s Instructions (optional)</label>
              <input
                value={doctorInstructions}
                onChange={(e) => setDoctorInstructions(e.target.value)}
                placeholder="As prescribed by Dr..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editingMed ? 'Save Changes' : 'Add Medicine'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMedicine(deleteTarget.id)}
        title="Delete Medicine"
        message={`Are you sure you want to remove "${deleteTarget?.name}" and its scheduled reminders?`}
        confirmLabel="Delete"
        danger
      />
    </div>
  );
}

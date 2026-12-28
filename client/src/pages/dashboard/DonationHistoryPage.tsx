import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Flag, HeartHandshake, Plus } from 'lucide-react';
import { Badge, Button, Card, EmptyState, Modal } from '../../components/ui/Primitives';
import { useNeuramed } from '../../context/NeuramedContext';
import type { DonationRequest } from '../../types';
import { formatDate, formatDateTime } from '../../utils/dateUtils';

export default function DonationHistoryPage() {
  const { donations, donationHistory, currentUser, reportDonation } = useNeuramed();
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedDonation, setSelectedDonation] = useState<DonationRequest | null>(null);

  const myDonations = donations.filter(
    (d) => !currentUser || currentUser.role !== 'donor' || d.donor_id === currentUser.id
  );
  const filtered = myDonations.filter(
    (d) => statusFilter === 'All' || d.status === statusFilter
  );

  const statusBadgeVariant = (status: string) => {
    if (status === 'Collected' || status === 'Approved') return 'success';
    if (status === 'Rejected') return 'danger';
    if (status === 'Collection Scheduled' || status === 'Under Verification') return 'info';
    return 'warning';
  };

  const downloadReceipt = (don: DonationRequest) => {
    const content = `
NEURAMED - MEDICINE DONATION RECEIPT (DEMO)
===========================================
Receipt ID: NR-${don.id.toUpperCase()}
Date: ${new Date().toLocaleDateString()}

Donor: ${don.donor_name}
Verified NGO Partner: ${don.ngo_name}
Status: ${don.status}

Medicine Details:
- Name: ${don.medicine_name}
- Manufacturer: ${don.manufacturer}
- Category: ${don.category}
- Quantity: ${don.available_quantity} units
- Expiry Date: ${don.expiry_date}
- Packaging: ${don.packaging_condition}
- Batch Number: ${don.batch_number || 'N/A'}

Safety & Compliance:
Transferred strictly via admin-verified NGO with pharmacist review.
Neuramed – Managing Medicines, Connecting Humanity.
    `.trim();

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Neuramed-Receipt-${don.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Donation Tracking &amp; History</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Monitor verification progress, collection schedules, and download receipts.
          </p>
        </div>
        <Link to="/dashboard/donate">
          <Button size="sm">
            <Plus className="h-4 w-4" /> New Donation
          </Button>
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          'All',
          'Pending Review',
          'Under Verification',
          'Approved',
          'Collection Scheduled',
          'Collected',
          'Rejected',
        ].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors ${
              statusFilter === st
                ? 'bg-teal-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<HeartHandshake className="h-6 w-6" />}
          title="No donation requests found"
          description="Submit eligible unused medicines to connect with verified NGOs."
          action={
            <Link to="/dashboard/donate">
              <Button>Donate Medicines</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((don) => (
            <Card key={don.id} className="p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-display text-lg font-semibold">{don.medicine_name}</h3>
                    <Badge variant={statusBadgeVariant(don.status)}>{don.status}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {don.manufacturer} • {don.available_quantity} units • Exp:{' '}
                    {formatDate(don.expiry_date)} • NGO: <strong>{don.ngo_name}</strong>
                  </p>
                  {don.collection_date && (
                    <p className="mt-1 text-xs text-teal-600 font-medium">
                      Collection Date: {formatDate(don.collection_date)}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={() => setSelectedDonation(don)}>
                    Track Timeline
                  </Button>
                  {['Approved', 'Collection Scheduled', 'Collected'].includes(don.status) && (
                    <Button variant="secondary" size="sm" onClick={() => downloadReceipt(don)}>
                      <Download className="h-3.5 w-3.5" /> Receipt
                    </Button>
                  )}
                  {!don.reported && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => reportDonation(don.id, 'User requested review')}
                    >
                      <Flag className="h-3.5 w-3.5" /> Report
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(selectedDonation)}
        onClose={() => setSelectedDonation(null)}
        title={`Donation Timeline — ${selectedDonation?.medicine_name}`}
      >
        {selectedDonation && (
          <div className="space-y-4">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5 text-xs space-y-1">
              <p>
                <strong>Assigned NGO:</strong> {selectedDonation.ngo_name}
              </p>
              <p>
                <strong>Packaging:</strong> {selectedDonation.packaging_condition}
              </p>
              <p>
                <strong>Storage:</strong> {selectedDonation.storage_info}
              </p>
            </div>
            <div className="space-y-3">
              {donationHistory
                .filter((h) => h.donation_id === selectedDonation.id)
                .map((h) => (
                  <div
                    key={h.id}
                    className="border-l-2 border-teal-500 pl-3.5 py-1 text-xs"
                  >
                    <p className="font-semibold text-[#102A43] dark:text-white">{h.status}</p>
                    <p className="text-slate-500">{h.notes}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{formatDateTime(h.created_at)}</p>
                  </div>
                ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

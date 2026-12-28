import { useState } from 'react';
import { Building2, CheckCircle2, Clock, PackageCheck, Search, ShieldAlert, XCircle } from 'lucide-react';
import { Badge, Button, Card } from '../../components/ui/Primitives';
import { useNeuramed } from '../../context/NeuramedContext';
import type { DonationStatus } from '../../types';
import { formatDate } from '../../utils/dateUtils';

export default function NGODashboardPage() {
  const { currentUser, ngos, donations, updateDonationStatus } = useNeuramed();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const myNgo =
    ngos.find((n) => n.user_id === currentUser?.id) ||
    ngos[0];

  const isVerified = myNgo?.verification_status === 'verified';

  const relevantDonations = donations.filter((d) => {
    const matchesSearch =
      d.medicine_name.toLowerCase().includes(search.toLowerCase()) ||
      d.pickup_location.toLowerCase().includes(search.toLowerCase());
    const matchesCat = categoryFilter === 'All' || d.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const pendingCount = relevantDonations.filter((d) =>
    ['Pending Review', 'Under Verification'].includes(d.status)
  ).length;
  const approvedCount = relevantDonations.filter((d) =>
    ['Approved', 'Collection Scheduled'].includes(d.status)
  ).length;
  const collectedCount = relevantDonations.filter((d) => d.status === 'Collected').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold">{myNgo?.name || 'NGO Partner Dashboard'}</h1>
            {isVerified ? (
              <Badge variant="success">
                <CheckCircle2 className="h-3 w-3" /> Verified NGO
              </Badge>
            ) : (
              <Badge variant="warning">
                <Clock className="h-3 w-3" /> Pending Admin Verification
              </Badge>
            )}
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Reg: {myNgo?.registration_number} • {myNgo?.city}, {myNgo?.state}
          </p>
        </div>
      </div>

      {!isVerified && (
        <div className="flex items-start gap-2.5 rounded-xl border border-orange-200 bg-orange-50/70 p-4 text-xs text-orange-900 dark:border-orange-900 dark:bg-orange-950/40 dark:text-orange-200">
          <ShieldAlert className="h-5 w-5 shrink-0 text-orange-600" />
          <div>
            <strong>Verification Required:</strong> Your NGO account is currently awaiting
            administrator document verification. Once approved by a platform admin, you can accept
            and schedule medicine collections.
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-4 border-l-4 border-l-orange-500">
          <p className="text-xs text-slate-500">Pending Review</p>
          <p className="mt-1 font-display text-2xl font-bold">{pendingCount}</p>
        </Card>
        <Card className="p-4 border-l-4 border-l-teal-500">
          <p className="text-xs text-slate-500">Approved / Scheduled</p>
          <p className="mt-1 font-display text-2xl font-bold">{approvedCount}</p>
        </Card>
        <Card className="p-4 border-l-4 border-l-emerald-500">
          <p className="text-xs text-slate-500">Successfully Collected</p>
          <p className="mt-1 font-display text-2xl font-bold">{collectedCount}</p>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search medicine or pickup location..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
        >
          <option value="All">All Categories</option>
          <option value="Cardiovascular">Cardiovascular</option>
          <option value="Chronic Care">Chronic Care</option>
          <option value="Supplements">Supplements</option>
          <option value="General">General</option>
        </select>
      </Card>

      {/* Requests Table/Cards */}
      <div className="space-y-4">
        {relevantDonations.map((don) => (
          <Card key={don.id} className="p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <Building2 className="h-4 w-4 text-teal-600" />
                  <h3 className="font-display text-base font-semibold">{don.medicine_name}</h3>
                  <Badge variant={don.status === 'Rejected' ? 'danger' : don.status === 'Collected' ? 'success' : 'info'}>
                    {don.status}
                  </Badge>
                </div>
                <p className="text-xs text-slate-500">
                  Donor: {don.donor_name} • Qty: {don.available_quantity} • Exp: {formatDate(don.expiry_date)} •{' '}
                  {don.packaging_condition}
                </p>
                <p className="text-xs text-slate-500">
                  Pickup: {don.pickup_location} • Contact: {don.contact_details}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={!isVerified}
                  onClick={() =>
                    updateDonationStatus(
                      don.id,
                      'Under Verification',
                      `Pharmacist review started by ${myNgo?.name}`
                    )
                  }
                >
                  Review
                </Button>
                <Button
                  size="sm"
                  disabled={!isVerified}
                  onClick={() =>
                    updateDonationStatus(
                      don.id,
                      'Approved',
                      `Approved by ${myNgo?.name} pharmacist`
                    )
                  }
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!isVerified}
                  onClick={() =>
                    updateDonationStatus(
                      don.id,
                      'Collection Scheduled',
                      'Pickup scheduled with donor',
                      new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0]
                    )
                  }
                >
                  Schedule Pickup
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={!isVerified}
                  onClick={() =>
                    updateDonationStatus(don.id, 'Collected', 'Collected & logged into dispensary')
                  }
                >
                  <PackageCheck className="h-3.5 w-3.5" /> Collected
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  disabled={!isVerified}
                  onClick={() =>
                    updateDonationStatus(
                      don.id,
                      'Rejected' as DonationStatus,
                      'Did not pass physical pharmacist inspection',
                      undefined,
                      'Rejected during NGO review'
                    )
                  }
                >
                  <XCircle className="h-3.5 w-3.5" /> Reject
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

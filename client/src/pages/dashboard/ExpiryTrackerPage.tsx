import { Link } from 'react-router-dom';
import { AlertTriangle, Calendar, HeartHandshake, ShieldAlert } from 'lucide-react';
import { Badge, Button, Card } from '../../components/ui/Primitives';
import { useNeuramed } from '../../context/NeuramedContext';
import { formatDate, getExpiryBadgeInfo, getExpiryCategory } from '../../utils/dateUtils';

export default function ExpiryTrackerPage() {
  const { medicines } = useNeuramed();

  const buckets = [
    {
      key: 'expired',
      title: 'Expired (Do Not Use or Donate)',
      badge: 'danger' as const,
      items: medicines.filter((m) => getExpiryCategory(m.expiry_date) === 'expired'),
    },
    {
      key: 'expiring_7',
      title: 'Expiring in 7 Days',
      badge: 'warning' as const,
      items: medicines.filter((m) => getExpiryCategory(m.expiry_date) === 'expiring_7'),
    },
    {
      key: 'expiring_15',
      title: 'Expiring in 15 Days',
      badge: 'warning' as const,
      items: medicines.filter((m) => getExpiryCategory(m.expiry_date) === 'expiring_15'),
    },
    {
      key: 'expiring_30',
      title: 'Expiring in 30 Days',
      badge: 'warning' as const,
      items: medicines.filter((m) => getExpiryCategory(m.expiry_date) === 'expiring_30'),
    },
    {
      key: 'safe',
      title: 'Active & Safe (> 30 Days)',
      badge: 'success' as const,
      items: medicines.filter((m) => getExpiryCategory(m.expiry_date) === 'safe'),
    },
  ];

  const sortedForCalendar = [...medicines].sort(
    (a, b) => new Date(a.expiry_date).getTime() - new Date(b.expiry_date).getTime()
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Medicine Expiry Tracker</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Automatic expiry categorization and safety checks.
        </p>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50/70 p-3.5 text-xs text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
        <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
        <span>
          <strong>Donation Safety Rule:</strong> Expired medicines are strictly excluded from
          donation. Unused medicines with sufficient shelf-life and intact, sealed packaging can be
          submitted for NGO pharmacist verification.
        </span>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {buckets.map((bucket) => (
          <Card key={bucket.key} className="p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-base font-semibold">{bucket.title}</h2>
              <Badge variant={bucket.badge}>{bucket.items.length}</Badge>
            </div>
            {bucket.items.length === 0 ? (
              <p className="py-4 text-xs text-slate-400">No medicines in this category.</p>
            ) : (
              <div className="space-y-2.5">
                {bucket.items.map((m) => {
                  const info = getExpiryBadgeInfo(m.expiry_date);
                  return (
                    <div
                      key={m.id}
                      className="flex items-center justify-between rounded-xl border border-slate-100 dark:border-slate-800 p-3"
                    >
                      <div>
                        <p className="font-semibold text-sm">{m.name}</p>
                        <p className="text-xs text-slate-500">
                          {m.quantity} {m.unit} • Exp: {formatDate(m.expiry_date)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${info.colorClass}`}>
                          {info.label}
                        </span>
                        {bucket.key === 'safe' && (
                          <Link to="/dashboard/donate">
                            <Button size="sm" variant="outline">
                              <HeartHandshake className="h-3.5 w-3.5" /> Donate
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* Expiry Calendar Timeline */}
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="h-4 w-4 text-teal-600" />
          <h2 className="font-display text-base font-semibold">Expiry Calendar Timeline</h2>
        </div>
        <div className="space-y-2">
          {sortedForCalendar.map((m) => {
            const info = getExpiryBadgeInfo(m.expiry_date);
            return (
              <div
                key={m.id}
                className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800/50 px-4 py-2.5 text-sm"
              >
                <div className="flex items-center gap-3">
                  <AlertTriangle
                    className={`h-4 w-4 ${
                      info.category === 'expired'
                        ? 'text-red-500'
                        : info.category === 'safe'
                        ? 'text-emerald-500'
                        : 'text-orange-500'
                    }`}
                  />
                  <span className="font-medium">{m.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-500">{formatDate(m.expiry_date)}</span>
                  <span className={`rounded-full border px-2 py-0.5 text-[11px] ${info.colorClass}`}>
                    {info.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

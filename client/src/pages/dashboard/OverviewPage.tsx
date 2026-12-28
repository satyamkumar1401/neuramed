import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  CalendarClock,
  CheckCircle2,
  HeartHandshake,
  Pill,
  Plus,
  SkipForward,
  TrendingUp,
} from 'lucide-react';
import { Badge, Button, Card } from '../../components/ui/Primitives';
import { useNeuramed } from '../../context/NeuramedContext';
import { formatDate, formatDateTime, getDaysUntilExpiry, getExpiryBadgeInfo } from '../../utils/dateUtils';

export default function OverviewPage() {
  const { currentUser, medicines, logs, donations, notifications, actionDose } = useNeuramed();

  const activeMeds = medicines.filter((m) => getDaysUntilExpiry(m.expiry_date) >= 0);
  const expiringSoonMeds = medicines.filter((m) => {
    const d = getDaysUntilExpiry(m.expiry_date);
    return d >= 0 && d <= 30;
  });
  const todayStr = new Date().toISOString().split('T')[0];
  const todaysLogs = logs.filter((l) => l.scheduled_for.startsWith(todayStr));
  const upcomingLogs = todaysLogs.filter((l) => l.status === 'upcoming');

  const takenCount = logs.filter((l) => l.status === 'taken').length;
  const totalActionable = logs.filter((l) => ['taken', 'skipped', 'missed'].includes(l.status)).length;
  const adherenceRate = totalActionable > 0 ? Math.round((takenCount / totalActionable) * 100) : 100;

  const kpis = [
    {
      label: 'Total Active Medicines',
      value: activeMeds.length,
      icon: <Pill className="h-5 w-5 text-emerald-600" />,
      color: 'border-l-4 border-l-emerald-500',
    },
    {
      label: "Today's Scheduled Doses",
      value: todaysLogs.length,
      icon: <CalendarClock className="h-5 w-5 text-teal-600" />,
      color: 'border-l-4 border-l-teal-500',
    },
    {
      label: 'Upcoming Reminders',
      value: upcomingLogs.length,
      icon: <Bell className="h-5 w-5 text-blue-600" />,
      color: 'border-l-4 border-l-blue-500',
    },
    {
      label: 'Expiring Soon (≤30d)',
      value: expiringSoonMeds.length,
      icon: <AlertTriangle className="h-5 w-5 text-orange-500" />,
      color: 'border-l-4 border-l-orange-500',
    },
    {
      label: 'Donation Activity',
      value: donations.length,
      icon: <HeartHandshake className="h-5 w-5 text-teal-600" />,
      color: 'border-l-4 border-l-teal-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">
            Welcome back, {currentUser?.full_name.split(' ')[0] || 'User'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Here is your daily medication schedule, expiry alerts, and donation overview.
          </p>
        </div>
        <div className="flex gap-2.5">
          <Link to="/dashboard/medicines?add=1">
            <Button size="sm">
              <Plus className="h-4 w-4" /> Quick Add Medicine
            </Button>
          </Link>
          <Link to="/dashboard/donate">
            <Button variant="outline" size="sm">
              <HeartHandshake className="h-4 w-4" /> Donate Unused
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {kpis.map((k) => (
          <Card key={k.label} className={`p-4 ${k.color}`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {k.label}
              </span>
              {k.icon}
            </div>
            <p className="mt-2 font-display text-2xl font-bold">{k.value}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Today's Schedule */}
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-lg font-semibold">Today&apos;s Medication Schedule</h2>
              <p className="text-xs text-slate-500">Adherence Score: {adherenceRate}%</p>
            </div>
            <Link to="/dashboard/schedule" className="text-xs font-semibold text-teal-600 hover:underline">
              Full Calendar →
            </Link>
          </div>

          <div className="space-y-3">
            {todaysLogs.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-400">No doses scheduled for today.</p>
            ) : (
              todaysLogs.map((log) => {
                const med = medicines.find((m) => m.id === log.medicine_id);
                const timePart = log.scheduled_for.split('T')[1]?.slice(0, 5) || '08:00';
                return (
                  <div
                    key={log.id}
                    className="flex flex-col gap-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 font-semibold text-xs">
                        {timePart}
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{med?.name || 'Medicine'}</p>
                        <p className="text-xs text-slate-500">
                          {med?.dosage} • {med?.quantity} {med?.unit} left
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {log.status === 'upcoming' ? (
                        <>
                          <Button size="sm" onClick={() => actionDose(log.id, 'taken')}>
                            <CheckCircle2 className="h-3.5 w-3.5" /> Taken
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => actionDose(log.id, 'skipped')}
                          >
                            <SkipForward className="h-3.5 w-3.5" /> Skip
                          </Button>
                        </>
                      ) : (
                        <Badge
                          variant={
                            log.status === 'taken'
                              ? 'success'
                              : log.status === 'skipped'
                              ? 'warning'
                              : 'danger'
                          }
                          className="capitalize"
                        >
                          {log.status}
                        </Badge>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>

        {/* Expiry Warnings & Adherence */}
        <div className="space-y-6">
          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-base font-semibold">Expiry Warning Cards</h2>
              <Link to="/dashboard/expiry" className="text-xs font-semibold text-teal-600 hover:underline">
                View All
              </Link>
            </div>
            <div className="space-y-2.5">
              {medicines
                .filter((m) => getDaysUntilExpiry(m.expiry_date) <= 30)
                .slice(0, 4)
                .map((m) => {
                  const badge = getExpiryBadgeInfo(m.expiry_date);
                  return (
                    <div
                      key={m.id}
                      className="flex items-center justify-between rounded-xl border border-slate-100 dark:border-slate-800 p-3"
                    >
                      <div>
                        <p className="text-sm font-semibold">{m.name}</p>
                        <p className="text-xs text-slate-400">Exp: {formatDate(m.expiry_date)}</p>
                      </div>
                      <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${badge.colorClass}`}>
                        {badge.label}
                      </span>
                    </div>
                  );
                })}
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="h-4 w-4 text-teal-600" />
              <h2 className="font-display text-base font-semibold">Recent Activity</h2>
            </div>
            <div className="space-y-2.5">
              {notifications.slice(0, 4).map((n) => (
                <div key={n.id} className="border-b border-slate-100 dark:border-slate-800 pb-2 last:border-0">
                  <p className="text-xs font-semibold">{n.title}</p>
                  <p className="text-[11px] text-slate-400">{formatDateTime(n.created_at)}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

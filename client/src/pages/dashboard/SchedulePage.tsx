import { useState } from 'react';
import {
  AlertCircle,
  Bell,
  BellRing,
  Calendar as CalendarIcon,
  CheckCircle2,
  SkipForward,
} from 'lucide-react';
import { Badge, Button, Card } from '../../components/ui/Primitives';
import { useNeuramed } from '../../context/NeuramedContext';
import { formatDateTime } from '../../utils/dateUtils';

export default function SchedulePage() {
  const {
    medicines,
    logs,
    actionDose,
    requestBrowserNotifications,
    sendTestBrowserNotification,
  } = useNeuramed();
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'taken' | 'skipped' | 'missed'>('all');

  const filteredLogs = logs.filter((l) => filter === 'all' || l.status === filter);
  const takenCount = logs.filter((l) => l.status === 'taken').length;
  const missedCount = logs.filter((l) => l.status === 'missed').length;
  const skippedCount = logs.filter((l) => l.status === 'skipped').length;
  const totalLogged = takenCount + missedCount + skippedCount;
  const adherence = totalLogged > 0 ? Math.round((takenCount / totalLogged) * 100) : 100;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Smart Medication Schedule</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track upcoming doses, adherence history, and browser push reminders.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={requestBrowserNotifications}>
            <Bell className="h-4 w-4" /> Enable Push Alerts
          </Button>
          <Button size="sm" onClick={sendTestBrowserNotification}>
            <BellRing className="h-4 w-4" /> Test Reminder
          </Button>
        </div>
      </div>

      {/* Missed Dose Safety Disclaimer */}
      <div className="flex items-start gap-2.5 rounded-xl border border-orange-200 bg-orange-50/70 p-3.5 text-xs text-orange-900 dark:border-orange-900 dark:bg-orange-950/40 dark:text-orange-200">
        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-orange-600" />
        <span>
          <strong>Missed Dose Policy:</strong> Neuramed never recommends taking a missed or
          double dose automatically. If you miss a dose, please follow your doctor&apos;s or
          pharmacist&apos;s instructions.
        </span>
      </div>

      {/* Adherence & Monthly Usage Report Summary */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs text-slate-500">Medication Adherence</p>
          <p className="mt-1 font-display text-2xl font-bold text-teal-600">{adherence}%</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Doses Taken</p>
          <p className="mt-1 font-display text-2xl font-bold text-emerald-600">{takenCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Doses Skipped</p>
          <p className="mt-1 font-display text-2xl font-bold text-orange-500">{skippedCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Missed Doses</p>
          <p className="mt-1 font-display text-2xl font-bold text-red-600">{missedCount}</p>
        </Card>
      </div>

      {/* Weekly Calendar Overview */}
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <CalendarIcon className="h-4 w-4 text-teal-600" />
          <h2 className="font-display text-base font-semibold">Daily Schedule Overview</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {medicines.map((m) => (
            <div
              key={m.id}
              className="rounded-xl border border-slate-100 dark:border-slate-800 p-3.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm">{m.name}</span>
                <Badge variant="info">{m.frequency}</Badge>
              </div>
              <p className="mt-1 text-xs text-slate-500">{m.dosage}</p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {m.reminder_times.map((t) => (
                  <span
                    key={t}
                    className="rounded-lg bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 text-xs font-medium text-blue-700 dark:text-blue-300"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Dose Logs & Actions */}
      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="font-display text-base font-semibold">Medication Logs</h2>
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'upcoming', 'taken', 'skipped', 'missed'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                  filter === tab
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filteredLogs.map((log) => {
            const med = medicines.find((m) => m.id === log.medicine_id);
            return (
              <div
                key={log.id}
                className="flex flex-col gap-3 rounded-xl border border-slate-100 dark:border-slate-800 p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-semibold text-sm">{med?.name || 'Medicine'}</p>
                  <p className="text-xs text-slate-500">
                    Scheduled: {formatDateTime(log.scheduled_for)}
                  </p>
                  {log.notes && (
                    <p className="mt-1 text-xs text-slate-400 italic">{log.notes}</p>
                  )}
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
          })}
        </div>
      </Card>
    </div>
  );
}

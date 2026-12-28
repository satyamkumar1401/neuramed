import React, { useState } from 'react';
import { Bell, CheckCircle2, ShieldCheck, Users, XCircle } from 'lucide-react';
import { Badge, Button, Card } from '../../components/ui/Primitives';
import { useNeuramed } from '../../context/NeuramedContext';
import { formatDateTime } from '../../utils/dateUtils';

export default function AdminDashboardPage() {
  const {
    users,
    ngos,
    verifications,
    donations,
    adminLogs,
    verifyNgo,
    toggleUserStatus,
    broadcastNotification,
  } = useNeuramed();

  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeMessage, setNoticeMessage] = useState('');

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle || !noticeMessage) return;
    broadcastNotification(noticeTitle, noticeMessage);
    setNoticeTitle('');
    setNoticeMessage('');
  };

  const reportedDonations = donations.filter((d) => d.reported);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-6 w-6 text-teal-600" />
          <h1 className="font-display text-2xl font-bold">Administrator Control Panel</h1>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Verify NGO credentials, monitor donations, manage users, and audit platform activity.
        </p>
      </div>

      {/* Analytics */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs text-slate-500">Total Users</p>
          <p className="mt-1 font-display text-2xl font-bold">{users.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Verified NGOs</p>
          <p className="mt-1 font-display text-2xl font-bold text-emerald-600">
            {ngos.filter((n) => n.verification_status === 'verified').length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Pending NGO Applications</p>
          <p className="mt-1 font-display text-2xl font-bold text-orange-500">
            {ngos.filter((n) => n.verification_status === 'pending').length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Donation Requests</p>
          <p className="mt-1 font-display text-2xl font-bold text-teal-600">{donations.length}</p>
        </Card>
      </div>

      {/* NGO Verification Queue */}
      <Card className="p-5">
        <h2 className="font-display text-lg font-semibold mb-4">NGO Document Verification</h2>
        <div className="space-y-3">
          {ngos.map((ngo) => {
            const ver = verifications.find((v) => v.ngo_id === ngo.id);
            return (
              <div
                key={ngo.id}
                className="flex flex-col gap-3 rounded-xl border border-slate-100 dark:border-slate-800 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{ngo.name}</span>
                    <Badge
                      variant={
                        ngo.verification_status === 'verified'
                          ? 'success'
                          : ngo.verification_status === 'rejected'
                          ? 'danger'
                          : 'warning'
                      }
                    >
                      {ngo.verification_status}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Reg: {ngo.registration_number} • Doc: {ver?.document_url || 'N/A'} • Pharmacist:{' '}
                    {ver?.pharmacist_license_no || 'N/A'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => verifyNgo(ngo.id, 'approved', 'Documents verified by Admin')}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => verifyNgo(ngo.id, 'rejected', 'Incomplete documentation')}
                  >
                    <XCircle className="h-3.5 w-3.5" /> Reject
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* User Management */}
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <Users className="h-4 w-4 text-teal-600" />
            <h2 className="font-display text-base font-semibold">Manage Users</h2>
          </div>
          <div className="space-y-2.5">
            {users.map((u) => (
              <div
                key={u.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 dark:border-slate-800 p-3 text-xs"
              >
                <div>
                  <p className="font-semibold">{u.full_name}</p>
                  <p className="text-slate-400">
                    {u.email} • <span className="uppercase">{u.role}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={u.status === 'active' ? 'success' : 'danger'}>{u.status}</Badge>
                  {u.role !== 'admin' && (
                    <Button variant="outline" size="sm" onClick={() => toggleUserStatus(u.id)}>
                      {u.status === 'active' ? 'Suspend' : 'Activate'}
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Broadcast Platform Notifications */}
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <Bell className="h-4 w-4 text-teal-600" />
            <h2 className="font-display text-base font-semibold">Platform Notifications</h2>
          </div>
          <form onSubmit={handleBroadcast} className="space-y-3">
            <input
              required
              value={noticeTitle}
              onChange={(e) => setNoticeTitle(e.target.value)}
              placeholder="Notification Title"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
            />
            <textarea
              required
              rows={3}
              value={noticeMessage}
              onChange={(e) => setNoticeMessage(e.target.value)}
              placeholder="Platform-wide safety or maintenance message..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
            />
            <Button type="submit" size="sm">
              Broadcast Notice
            </Button>
          </form>

          {reportedDonations.length > 0 && (
            <div className="mt-5 border-t border-slate-100 dark:border-slate-800 pt-4">
              <h3 className="text-xs font-semibold uppercase text-red-600 mb-2">
                Reported Listings ({reportedDonations.length})
              </h3>
              {reportedDonations.map((r) => (
                <p key={r.id} className="text-xs text-slate-600 dark:text-slate-300">
                  • {r.medicine_name} — {r.report_reason}
                </p>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Admin Activity Logs */}
      <Card className="p-5">
        <h2 className="font-display text-base font-semibold mb-3">Admin Activity Audit Logs</h2>
        <div className="space-y-2 text-xs">
          {adminLogs.map((log) => (
            <div
              key={log.id}
              className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800/50 px-3.5 py-2"
            >
              <span className="font-mono font-semibold text-teal-700 dark:text-teal-400">
                {log.action}
              </span>
              <span className="text-slate-500">{JSON.stringify(log.details)}</span>
              <span className="text-slate-400">{formatDateTime(log.created_at)}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

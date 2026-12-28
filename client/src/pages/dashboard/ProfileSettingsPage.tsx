import React, { useState } from 'react';
import { Bell, Lock, Shield, User } from 'lucide-react';
import { Button, Card } from '../../components/ui/Primitives';
import { useNeuramed } from '../../context/NeuramedContext';

export default function ProfileSettingsPage({ tab = 'profile' }: { tab?: 'profile' | 'settings' }) {
  const { currentUser, updateProfile, darkMode, toggleDarkMode, notify, requestBrowserNotifications } =
    useNeuramed();

  const [fullName, setFullName] = useState(currentUser?.full_name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [location, setLocation] = useState(currentUser?.location || '');
  const [emergencyContact, setEmergencyContact] = useState(currentUser?.emergency_contact || '');

  const prefs = currentUser?.notification_preferences || {
    inApp: true,
    browserPush: false,
    expiryAlerts: true,
    lowStockAlerts: true,
    donationUpdates: true,
  };

  const privacy = currentUser?.privacy_settings || {
    shareLocationWithVerifiedNgo: true,
    anonymizePublicStats: true,
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      full_name: fullName,
      phone,
      location,
      emergency_contact: emergencyContact,
    });
  };

  const togglePref = (key: keyof typeof prefs) => {
    updateProfile({
      notification_preferences: { ...prefs, [key]: !prefs[key] },
    });
  };

  const togglePrivacy = (key: keyof typeof privacy) => {
    updateProfile({
      privacy_settings: { ...privacy, [key]: !privacy[key] },
    });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl font-bold">
          {tab === 'profile' ? 'User Profile' : 'Settings & Preferences'}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Manage your personal details, notification channels, and privacy controls.
        </p>
      </div>

      {tab === 'profile' ? (
        <Card className="p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-600 text-xl font-bold text-white">
              {currentUser?.full_name?.slice(0, 2).toUpperCase() || 'NM'}
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold">{currentUser?.full_name}</h2>
              <p className="text-xs text-slate-500">{currentUser?.email}</p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold mb-1">Full Name</label>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Email Address</label>
                <input
                  disabled
                  value={currentUser?.email || ''}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/50 px-3 py-2 text-sm opacity-75"
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold mb-1">Phone Number</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Location</label>
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Emergency Contact (optional)</label>
              <input
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
                placeholder="Name & phone number"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
            <Button type="submit">
              <User className="h-4 w-4" /> Save Profile
            </Button>
          </form>
        </Card>
      ) : (
        <div className="space-y-6">
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-teal-600" />
                <h2 className="font-display text-base font-semibold">Notification Preferences</h2>
              </div>
              <Button variant="outline" size="sm" onClick={requestBrowserNotifications}>
                Browser Permission
              </Button>
            </div>
            {(
              [
                ['inApp', 'In-App Medication Reminders'],
                ['browserPush', 'Browser Push Notifications'],
                ['expiryAlerts', 'Medicine Expiry Warnings (30d / 15d / 7d)'],
                ['lowStockAlerts', 'Low Medicine Stock Alerts'],
                ['donationUpdates', 'NGO Donation Status Updates'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex items-center justify-between text-sm cursor-pointer">
                <span>{label}</span>
                <input
                  type="checkbox"
                  checked={prefs[key]}
                  onChange={() => togglePref(key)}
                  className="h-4 w-4 accent-teal-600"
                />
              </label>
            ))}
          </Card>

          <Card className="p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-teal-600" />
              <h2 className="font-display text-base font-semibold">Privacy &amp; Appearance</h2>
            </div>
            <label className="flex items-center justify-between text-sm cursor-pointer">
              <span>Dark Mode Theme</span>
              <input
                type="checkbox"
                checked={darkMode}
                onChange={toggleDarkMode}
                className="h-4 w-4 accent-teal-600"
              />
            </label>
            <label className="flex items-center justify-between text-sm cursor-pointer">
              <span>Share pickup location only with verified NGOs</span>
              <input
                type="checkbox"
                checked={privacy.shareLocationWithVerifiedNgo}
                onChange={() => togglePrivacy('shareLocationWithVerifiedNgo')}
                className="h-4 w-4 accent-teal-600"
              />
            </label>
            <label className="flex items-center justify-between text-sm cursor-pointer">
              <span>Anonymize personal data in public impact statistics</span>
              <input
                type="checkbox"
                checked={privacy.anonymizePublicStats}
                onChange={() => togglePrivacy('anonymizePublicStats')}
                className="h-4 w-4 accent-teal-600"
              />
            </label>
          </Card>

          <Card className="p-6 space-y-3">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-teal-600" />
              <h2 className="font-display text-base font-semibold">Password Management</h2>
            </div>
            <p className="text-xs text-slate-500">
              Update your account password (simulated in Demo Mode).
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                notify({
                  type: 'success',
                  title: 'Password Reset Email Dispatched (Demo)',
                })
              }
            >
              Send Password Change Link
            </Button>
          </Card>
        </div>
      )}
    </div>
  );
}

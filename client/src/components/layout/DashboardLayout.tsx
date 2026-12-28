import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  Building2,
  CalendarClock,
  Check,
  HeartHandshake,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Pill,
  Settings,
  ShieldCheck,
  Sun,
  User,
  X,
} from 'lucide-react';
import { Badge, Button, NeuramedLogo } from '../ui/Primitives';
import { useNeuramed } from '../../context/NeuramedContext';
import { formatDateTime } from '../../utils/dateUtils';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const {
    currentUser,
    logout,
    darkMode,
    toggleDarkMode,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    isDemoMode,
  } = useNeuramed();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const navigate = useNavigate();

  const userNotifs = notifications.filter(
    (n) => !currentUser || n.user_id === currentUser.id || n.type === 'system'
  );
  const unreadCount = userNotifs.filter((n) => !n.read).length;

  const donorNav = [
    { to: '/dashboard', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" />, end: true },
    { to: '/dashboard/medicines', label: 'My Medicines', icon: <Pill className="h-4 w-4" /> },
    { to: '/dashboard/schedule', label: 'Medication Schedule', icon: <CalendarClock className="h-4 w-4" /> },
    { to: '/dashboard/expiry', label: 'Expiry Tracker', icon: <Bell className="h-4 w-4" /> },
    { to: '/dashboard/donate', label: 'Donate Medicines', icon: <HeartHandshake className="h-4 w-4" /> },
    { to: '/dashboard/donations', label: 'Donation History', icon: <History className="h-4 w-4" /> },
    { to: '/ngos', label: 'NGO Discovery', icon: <Building2 className="h-4 w-4" /> },
    { to: '/dashboard/profile', label: 'Profile', icon: <User className="h-4 w-4" /> },
    { to: '/dashboard/settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
  ];

  const ngoNav = [
    { to: '/ngo', label: 'NGO Dashboard', icon: <Building2 className="h-4 w-4" />, end: true },
    { to: '/dashboard/profile', label: 'Profile', icon: <User className="h-4 w-4" /> },
    { to: '/dashboard/settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
  ];

  const adminNav = [
    { to: '/admin', label: 'Admin Panel', icon: <ShieldCheck className="h-4 w-4" />, end: true },
    { to: '/ngos', label: 'NGO Directory', icon: <Building2 className="h-4 w-4" /> },
    { to: '/dashboard/profile', label: 'Profile', icon: <User className="h-4 w-4" /> },
    { to: '/dashboard/settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
  ];

  const navItems =
    currentUser?.role === 'admin'
      ? adminNav
      : currentUser?.role === 'ngo'
      ? ngoNav
      : donorNav;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#07131f] text-[#102A43] dark:text-slate-100 flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 transform border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-transform duration-200 lg:static lg:translate-x-0 flex flex-col justify-between ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-5 py-4">
            <Link to="/">
              <NeuramedLogo />
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1 text-slate-400 lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="p-3 space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-teal-600 text-white shadow-sm shadow-teal-600/20'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`
                }
              >
                {item.icon}
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="border-t border-slate-100 dark:border-slate-800 p-4 space-y-3">
          {currentUser && (
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3">
              <p className="truncate text-xs font-semibold text-[#102A43] dark:text-white">
                {currentUser.full_name}
              </p>
              <div className="mt-1 flex items-center justify-between">
                <Badge variant="info" className="uppercase text-[10px]">
                  {currentUser.role}
                </Badge>
                {isDemoMode && <span className="text-[10px] text-slate-400">Demo Mode</span>}
              </div>
            </div>
          )}
          <Button variant="outline" size="sm" className="w-full" onClick={handleLogout}>
            <LogOut className="h-4 w-4" /> Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800 bg-white/85 dark:bg-slate-900/85 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="rounded-xl border border-slate-200 dark:border-slate-700 p-2 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-xs font-medium text-slate-400">
                Neuramed – Managing Medicines, Connecting Humanity
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={toggleDarkMode}
              aria-label="Toggle dark mode"
              className="rounded-xl border border-slate-200 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Notification Centre */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notification Centre"
                className="relative rounded-xl border border-slate-200 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-2xl z-50">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5 mb-2.5">
                    <h4 className="font-display text-sm font-semibold">Notification Centre</h4>
                    <button
                      onClick={markAllNotificationsRead}
                      className="text-xs font-medium text-teal-600 hover:underline flex items-center gap-1"
                    >
                      <Check className="h-3 w-3" /> Mark all read
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto space-y-2">
                    {userNotifs.length === 0 ? (
                      <p className="py-6 text-center text-xs text-slate-400">No notifications</p>
                    ) : (
                      userNotifs.map((n) => (
                        <div
                          key={n.id}
                          onClick={() => markNotificationRead(n.id)}
                          className={`cursor-pointer rounded-xl border p-2.5 text-xs transition-colors ${
                            n.read
                              ? 'border-slate-100 dark:border-slate-800 opacity-70'
                              : 'border-teal-200 bg-teal-50/50 dark:border-teal-900 dark:bg-teal-950/30'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[#102A43] dark:text-white">
                              {n.title}
                            </span>
                            <span className="text-[10px] text-slate-400 shrink-0">
                              {formatDateTime(n.created_at)}
                            </span>
                          </div>
                          <p className="mt-1 text-slate-600 dark:text-slate-300">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}

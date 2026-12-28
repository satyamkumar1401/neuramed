import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { NeuramedProvider, useNeuramed } from './context/NeuramedContext';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import NGODiscoveryPage from './pages/NGODiscoveryPage';
import DashboardLayout from './components/layout/DashboardLayout';
import OverviewPage from './pages/dashboard/OverviewPage';
import MedicinesPage from './pages/dashboard/MedicinesPage';
import SchedulePage from './pages/dashboard/SchedulePage';
import ExpiryTrackerPage from './pages/dashboard/ExpiryTrackerPage';
import DonateMedicinePage from './pages/dashboard/DonateMedicinePage';
import DonationHistoryPage from './pages/dashboard/DonationHistoryPage';
import ProfileSettingsPage from './pages/dashboard/ProfileSettingsPage';
import NGODashboardPage from './pages/ngo/NGODashboardPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import type { UserRole } from './types';

function ProtectedRoute({
  children,
  allowedRoles,
}: {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}) {
  const { currentUser } = useNeuramed();
  if (!currentUser) {
    return <Navigate to="/auth" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    const fallback =
      currentUser.role === 'admin' ? '/admin' : currentUser.role === 'ngo' ? '/ngo' : '/dashboard';
    return <Navigate to={fallback} replace />;
  }
  return <DashboardLayout>{children}</DashboardLayout>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/ngos" element={<NGODiscoveryPage />} />

      {/* Individual User / Donor Dashboard */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute allowedRoles={['donor', 'admin']}>
            <OverviewPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/medicines"
        element={
          <ProtectedRoute allowedRoles={['donor', 'admin']}>
            <MedicinesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/schedule"
        element={
          <ProtectedRoute allowedRoles={['donor', 'admin']}>
            <SchedulePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/expiry"
        element={
          <ProtectedRoute allowedRoles={['donor', 'admin']}>
            <ExpiryTrackerPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/donate"
        element={
          <ProtectedRoute allowedRoles={['donor', 'admin']}>
            <DonateMedicinePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/donations"
        element={
          <ProtectedRoute allowedRoles={['donor', 'admin']}>
            <DonationHistoryPage />
          </ProtectedRoute>
        }
      />

      {/* Shared Profile & Settings */}
      <Route
        path="/dashboard/profile"
        element={
          <ProtectedRoute>
            <ProfileSettingsPage tab="profile" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/settings"
        element={
          <ProtectedRoute>
            <ProfileSettingsPage tab="settings" />
          </ProtectedRoute>
        }
      />

      {/* NGO Partner Dashboard */}
      <Route
        path="/ngo"
        element={
          <ProtectedRoute allowedRoles={['ngo', 'admin']}>
            <NGODashboardPage />
          </ProtectedRoute>
        }
      />

      {/* Admin Dashboard */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboardPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <NeuramedProvider>
        <AppRoutes />
      </NeuramedProvider>
    </BrowserRouter>
  );
}

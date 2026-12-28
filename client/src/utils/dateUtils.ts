export type ExpiryCategory =
  | 'expired'
  | 'expiring_7'
  | 'expiring_15'
  | 'expiring_30'
  | 'safe';

export function getDaysUntilExpiry(expiryDateStr: string): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const exp = new Date(expiryDateStr);
  exp.setHours(0, 0, 0, 0);
  return Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function getExpiryCategory(expiryDateStr: string): ExpiryCategory {
  const days = getDaysUntilExpiry(expiryDateStr);
  if (days < 0) return 'expired';
  if (days <= 7) return 'expiring_7';
  if (days <= 15) return 'expiring_15';
  if (days <= 30) return 'expiring_30';
  return 'safe';
}

export function getExpiryBadgeInfo(expiryDateStr: string): {
  label: string;
  colorClass: string;
  days: number;
  category: ExpiryCategory;
} {
  const days = getDaysUntilExpiry(expiryDateStr);
  const category = getExpiryCategory(expiryDateStr);

  if (category === 'expired') {
    return {
      label: `Expired (${Math.abs(days)}d ago)`,
      colorClass: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800',
      days,
      category,
    };
  }
  if (category === 'expiring_7') {
    return {
      label: days === 0 ? 'Expires Today' : `Expiring in ${days}d`,
      colorClass: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800',
      days,
      category,
    };
  }
  if (category === 'expiring_15' || category === 'expiring_30') {
    return {
      label: `Expiring in ${days}d`,
      colorClass: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
      days,
      category,
    };
  }
  return {
    label: `Active (${days}d left)`,
    colorClass: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
    days,
    category,
  };
}

export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

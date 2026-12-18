import type { DelayStatus } from '../types/market';

export function formatInr(value: number | null | undefined, decimals = 2): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '—';
  return `₹${value.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatIndexPoints(value: number | null | undefined, decimals = 2): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '—';
  return value.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatCrores(valueInCr: number | null | undefined): string {
  if (typeof valueInCr !== 'number' || !Number.isFinite(valueInCr)) return '—';
  if (Math.abs(valueInCr) >= 100000) {
    return `₹${(valueInCr / 100000).toFixed(2)} L Cr`;
  }
  return `₹${valueInCr.toLocaleString('en-IN', { maximumFractionDigits: 2 })} Cr`;
}

export function formatVolumeCompact(volume: number | null | undefined): string {
  if (typeof volume !== 'number' || !Number.isFinite(volume) || volume <= 0) return '—';
  if (volume >= 1e7) return `${(volume / 1e7).toFixed(2)} Cr`;
  if (volume >= 1e5) return `${(volume / 1e5).toFixed(2)} L`;
  if (volume >= 1e3) return `${(volume / 1e3).toFixed(1)} K`;
  return volume.toLocaleString('en-IN');
}

export function formatSignedChange(
  change: number | null | undefined,
  changePercent: number | null | undefined,
  isCurrency = true
): string {
  if (typeof change !== 'number' || typeof changePercent !== 'number') return '—';
  const sign = change >= 0 ? '+' : '';
  const prefix = isCurrency ? '₹' : '';
  return `${sign}${prefix}${change.toFixed(2)} (${sign}${changePercent.toFixed(2)}%)`;
}

export function formatIstTimestamp(isoString: string | null | undefined): string {
  if (!isoString) return 'Timestamp unavailable';
  const ms = Date.parse(isoString);
  if (Number.isNaN(ms)) return 'Timestamp unavailable';
  return (
    new Date(ms).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }) + ' IST'
  );
}

export function getDelayStatusMeta(status: DelayStatus): {
  badgeText: string;
  toneClass: string;
} {
  switch (status) {
    case 'DELAYED_15M':
      return {
        badgeText: 'DELAYED ~15M',
        toneClass: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30',
      };
    case 'EOD':
      return {
        badgeText: 'END-OF-DAY',
        toneClass: 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30',
      };
    case 'PREVIOUS_CLOSE':
      return {
        badgeText: 'PREV CLOSE',
        toneClass: 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/30',
      };
    case 'OFFICIAL_FILING':
      return {
        badgeText: 'OFFICIAL FILING',
        toneClass: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
      };
    case 'RSS_SYNDICATED':
      return {
        badgeText: 'RSS ATTRIBUTION',
        toneClass: 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/30',
      };
    case 'UNAVAILABLE':
      return {
        badgeText: 'UNAVAILABLE',
        toneClass: 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30',
      };
  }
}

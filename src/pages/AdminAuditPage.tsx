import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { fetchAdminAuditLogs, type ClientAuditLogEntry } from '../lib/auditClient';

export const AdminAuditPage: React.FC = () => {
  const { isAuthenticated, isAdmin, isAuthReady } = useAuth();
  const [logs, setLogs] = useState<ClientAuditLogEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [actionFilter, setActionFilter] = useState<string>('');

  const [hasLoadedInitial, setHasLoadedInitial] = useState<boolean>(false);

  const loadLogs = useCallback(async () => {
    if (!isAuthenticated || !isAdmin) return;
    setLoading(true);
    setError(null);
    const result = await fetchAdminAuditLogs({
      limit: 100,
      ...(actionFilter ? { action: actionFilter } : {}),
    });
    if (!result.ok) {
      setError(result.message || `HTTP ${result.status}`);
      setLogs([]);
    } else {
      setLogs(result.logs);
    }
    setHasLoadedInitial(true);
    setLoading(false);
  }, [isAuthenticated, isAdmin, actionFilter]);

  useEffect(() => {
    if (!isAuthReady || !isAuthenticated || !isAdmin) return;
    let cancelled = false;
    (async () => {
      const result = await fetchAdminAuditLogs({
        limit: 100,
        ...(actionFilter ? { action: actionFilter } : {}),
      });
      if (cancelled) return;
      if (!result.ok) {
        setError(result.message || `HTTP ${result.status}`);
        setLogs([]);
      } else {
        setError(null);
        setLogs(result.logs);
      }
      setHasLoadedInitial(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [isAuthReady, isAuthenticated, isAdmin, actionFilter]);

  if (!isAuthReady) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 text-xs font-mono text-slate-500">
        Verifying session permissions...
      </div>
    );
  }

  if (!isAuthenticated || !isAdmin) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="rounded-2xl bg-white dark:bg-dark-card border border-red-500/30 p-8 shadow-editorial text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="font-mono text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400">
            HTTP 403 · Administrator Access Required
          </div>
          <h1 className="text-2xl font-serif font-bold text-slate-900 dark:text-white">
            Restricted Security Audit Console
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-sans leading-relaxed">
            Global security audit logs are protected by server-side Firebase ID token verification and are restricted exclusively to accounts assigned the <code className="font-mono">admin</code> role.
          </p>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B192C] text-white font-mono text-xs font-bold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Dashboard</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-dark-border">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 font-mono text-xs font-bold uppercase">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin Security Console</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 dark:text-white">
            Platform Audit Trail
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-sans">
            Server-timestamped authentication, role changes, rate-limit events, and unauthorized access attempts. Secrets and tokens are automatically redacted.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <select
            value={actionFilter}
            onChange={e => setActionFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border text-slate-800 dark:text-slate-200"
            aria-label="Filter by audit action"
          >
            <option value="">All Actions</option>
            <option value="AUTH_LOGIN_SUCCESS">AUTH_LOGIN_SUCCESS</option>
            <option value="AUTH_REGISTER_SUCCESS">AUTH_REGISTER_SUCCESS</option>
            <option value="AUTH_LOGOUT">AUTH_LOGOUT</option>
            <option value="ADMIN_ROLE_CHANGED">ADMIN_ROLE_CHANGED</option>
            <option value="ADMIN_AUDIT_VIEWED">ADMIN_AUDIT_VIEWED</option>
            <option value="UNAUTHORIZED_ACCESS_ATTEMPT">UNAUTHORIZED_ACCESS_ATTEMPT</option>
            <option value="RATE_LIMIT_EXCEEDED">RATE_LIMIT_EXCEEDED</option>
          </select>

          <button
            type="button"
            onClick={() => void loadLogs()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B192C] hover:bg-navy-800 text-white font-bold transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/25 text-xs font-mono text-red-700 dark:text-red-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs font-mono">
            <thead className="bg-paper-50 dark:bg-dark-surface border-b border-slate-200 dark:border-dark-border text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-bold">Timestamp (UTC)</th>
                <th className="px-4 py-3 font-bold">Action</th>
                <th className="px-4 py-3 font-bold">Actor UID</th>
                <th className="px-4 py-3 font-bold">Role</th>
                <th className="px-4 py-3 font-bold">Target</th>
                <th className="px-4 py-3 font-bold">Outcome</th>
                <th className="px-4 py-3 font-bold">Metadata</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-dark-border/60">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    {loading || !hasLoadedInitial ? 'Loading audit trail...' : 'No audit events recorded yet.'}
                  </td>
                </tr>
              ) : (
                logs.map(entry => (
                  <tr key={entry.eventId} className="hover:bg-paper-50 dark:hover:bg-dark-surface/50">
                    <td className="px-4 py-3 whitespace-nowrap text-slate-600 dark:text-slate-300">
                      {entry.timestamp}
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                      {entry.action}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {entry.actorUid ? entry.actorUid.slice(0, 14) : 'anonymous'}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-dark-surface border border-slate-200 dark:border-dark-border">
                        {entry.actorRole}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {entry.targetResource}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {entry.outcome === 'success' ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          success
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 font-bold">
                          <XCircle className="w-3.5 h-3.5" />
                          {entry.outcome}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400 max-w-xs truncate">
                      {entry.metadata ? JSON.stringify(entry.metadata) : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

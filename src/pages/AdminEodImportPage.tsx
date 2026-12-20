import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Database,
  FileUp,
  Lock,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  parseBhavcopyCsv,
  type AuthorizedEodSourceType,
} from '../../shared/eodBhavcopy';
import type { MasterExchangeCode } from '../../shared/nseBseInstrumentMaster';
import { useAuth } from '../hooks/useAuth';
import {
  deleteAdminEodSnapshot,
  fetchAdminEodSnapshots,
  submitAdminEodImport,
  type AdminSnapshotSummary,
} from '../lib/eodClient';

export const AdminEodImportPage: React.FC = () => {
  const { isAuthenticated, isAdmin, isAuthReady } = useAuth();

  const [exchange, setExchange] = useState<MasterExchangeCode>('NSE');
  const [sourceType, setSourceType] = useState<AuthorizedEodSourceType>('AUTHORIZED_NSE_UDIFF');
  const [fileName, setFileName] = useState('');
  const [fallbackTradeDate, setFallbackTradeDate] = useState('');
  const [csvText, setCsvText] = useState('');
  const [authorizationConfirmed, setAuthorizationConfirmed] = useState(false);
  const [redistributionPermitted, setRedistributionPermitted] = useState(false);
  const [licenseReference, setLicenseReference] = useState('');
  const [authorizationNote, setAuthorizationNote] = useState('');
  const [sourceAttribution, setSourceAttribution] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{
    kind: 'success' | 'error';
    text: string;
    note?: string;
  } | null>(null);

  const [summary, setSummary] = useState<AdminSnapshotSummary | null>(null);
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);

  const loadSnapshots = useCallback(async () => {
    if (!isAuthenticated || !isAdmin) return;
    setLoadingList(true);
    setListError(null);
    const res = await fetchAdminEodSnapshots();
    if (!res.ok || !res.data) {
      setListError(res.message || `HTTP ${res.status}`);
    } else {
      setSummary(res.data);
    }
    setLoadingList(false);
  }, [isAuthenticated, isAdmin]);

  useEffect(() => {
    if (!isAuthReady || !isAuthenticated || !isAdmin) return;
    let cancelled = false;
    (async () => {
      const res = await fetchAdminEodSnapshots();
      if (cancelled) return;
      if (!res.ok || !res.data) {
        setListError(res.message || `HTTP ${res.status}`);
      } else {
        setListError(null);
        setSummary(res.data);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAuthReady, isAuthenticated, isAdmin]);

  const preview = useMemo(() => {
    if (!csvText.trim()) return null;
    return parseBhavcopyCsv(csvText, {
      exchange,
      fallbackTradeDate: fallbackTradeDate || undefined,
    });
  }, [csvText, exchange, fallbackTradeDate]);

  const handleExchangeChange = (next: MasterExchangeCode) => {
    setExchange(next);
    if (next === 'NSE' && sourceType === 'AUTHORIZED_BSE_UDIFF') {
      setSourceType('AUTHORIZED_NSE_UDIFF');
    } else if (next === 'BSE' && sourceType === 'AUTHORIZED_NSE_UDIFF') {
      setSourceType('AUTHORIZED_BSE_UDIFF');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_800_000) {
      setSubmitMessage({
        kind: 'error',
        text: 'CSV file exceeds 1.8 MB limit for single-snapshot import.',
      });
      return;
    }
    const text = await file.text();
    setFileName(file.name);
    setCsvText(text);
    setSubmitMessage(null);
  };

  const handleImportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitMessage(null);

    if (!authorizationConfirmed) {
      setSubmitMessage({
        kind: 'error',
        text: 'Confirm that this CSV comes from an authorized source before importing.',
      });
      return;
    }
    if (redistributionPermitted && licenseReference.trim().length < 4) {
      setSubmitMessage({
        kind: 'error',
        text: 'A written permission or licence reference is required to enable redistribution.',
      });
      return;
    }

    setSubmitting(true);
    const res = await submitAdminEodImport({
      exchange,
      sourceType,
      authorizationConfirmed,
      redistributionPermitted,
      ...(licenseReference.trim() ? { licenseReference: licenseReference.trim() } : {}),
      ...(authorizationNote.trim() ? { authorizationNote: authorizationNote.trim() } : {}),
      ...(sourceAttribution.trim() ? { sourceAttribution: sourceAttribution.trim() } : {}),
      ...(fileName.trim() ? { fileName: fileName.trim() } : {}),
      ...(fallbackTradeDate.trim() ? { fallbackTradeDate: fallbackTradeDate.trim() } : {}),
      csvText,
    });
    setSubmitting(false);

    if (!res.ok) {
      setSubmitMessage({ kind: 'error', text: res.message });
      return;
    }

    setSubmitMessage({
      kind: 'success',
      text: `${res.message} (${
        res.persistentStorage
          ? 'Saved to persistent storage.'
          : 'Saved to local dev in-memory store only — configure persistent storage for production.'
      })`,
      note: res.publicPublishNote,
    });
    await loadSnapshots();
  };

  const handleDeleteSnapshot = async (snapshotId: string) => {
    const res = await deleteAdminEodSnapshot(snapshotId);
    if (!res.ok) {
      setListError(res.message);
      return;
    }
    await loadSnapshots();
  };

  if (!isAuthReady) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 text-xs font-mono text-slate-500">
        Verifying administrator permissions...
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
            Restricted Authorized EOD Import Console
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-sans leading-relaxed">
            Importing or revoking NSE/BSE End-of-Day Bhavcopy snapshots is restricted to server-verified{' '}
            <code className="font-mono">admin</code> accounts and logged to the security audit trail.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Link
              to="/simulator/eod"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B192C] text-white font-mono text-xs font-bold"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to EOD Paper Lab</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-dark-border">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 font-mono text-xs font-bold uppercase">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin Compliance Pipeline · Stage 2</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 dark:text-white">
            Authorized EOD Bhavcopy Import
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-sans max-w-3xl">
            Upload authorized NSE/BSE UDiFF or legacy Bhavcopy CSV snapshots strictly matched against Market Theory’s 65-company master. Public redistribution remains locked by default unless written permission and server environment gates are explicitly enabled.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs shrink-0">
          <Link
            to="/simulator/eod"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border text-slate-700 dark:text-slate-200 font-bold"
          >
            <span>Open EOD Paper Lab</span>
          </Link>
          <button
            type="button"
            onClick={() => void loadSnapshots()}
            disabled={loadingList}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B192C] text-white font-bold disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingList ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Server Environment Gates */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
        <div className="p-4 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial flex items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-[10px] uppercase text-slate-400 font-bold">Public Display Gate</div>
            <div className="font-bold text-slate-900 dark:text-white">ALLOW_PUBLIC_EOD_DISPLAY</div>
          </div>
          <span
            className={`px-2.5 py-1 rounded font-bold inline-flex items-center gap-1 ${
              summary?.serverGates.allowPublicEodDisplay
                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                : 'bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/30'
            }`}
          >
            <Lock className="w-3 h-3" />
            {summary?.serverGates.allowPublicEodDisplay ? 'ENABLED' : 'LOCKED'}
          </span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial flex items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-[10px] uppercase text-slate-400 font-bold">Academic Demo Gate</div>
            <div className="font-bold text-slate-900 dark:text-white">ALLOW_RESTRICTED_DEMO_EOD</div>
          </div>
          <span
            className={`px-2.5 py-1 rounded font-bold inline-flex items-center gap-1 ${
              summary?.serverGates.allowRestrictedDemoEod
                ? 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/30'
                : 'bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/30'
            }`}
          >
            <Database className="w-3 h-3" />
            {summary?.serverGates.allowRestrictedDemoEod ? 'AUTH ONLY' : 'LOCKED'}
          </span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial flex items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-[10px] uppercase text-slate-400 font-bold">Snapshot Storage</div>
            <div className="font-bold text-slate-900 dark:text-white">Persistent Backend</div>
          </div>
          <span
            className={`px-2.5 py-1 rounded font-bold inline-flex items-center gap-1 ${
              summary?.storageStatus?.persistentConfigured
                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                : summary?.storageStatus?.requiresPersistentStorage
                  ? 'bg-red-500/10 text-red-700 dark:text-red-300 border border-red-500/30'
                  : 'bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/30'
            }`}
          >
            <Database className="w-3 h-3" />
            {summary?.storageStatus?.persistentConfigured
              ? 'READY'
              : summary?.storageStatus?.requiresPersistentStorage
                ? 'REQUIRED'
                : 'DEV ONLY'}
          </span>
        </div>
      </div>

      {/* Upload Form */}
      <form
        onSubmit={handleImportSubmit}
        className="rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-6 shadow-editorial space-y-5"
      >
        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-dark-border pb-3">
          <FileUp className="w-4 h-4 text-emerald-600" />
          <h2 className="font-serif font-bold text-lg text-slate-900 dark:text-white">
            Import Authorized Snapshot CSV
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
          <label className="space-y-1.5">
            <span className="font-bold text-slate-700 dark:text-slate-300">Exchange</span>
            <select
              value={exchange}
              onChange={e => handleExchangeChange(e.target.value as MasterExchangeCode)}
              className="w-full px-3 py-2 rounded-lg bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border"
            >
              <option value="NSE">NSE</option>
              <option value="BSE">BSE</option>
            </select>
          </label>

          <label className="space-y-1.5">
            <span className="font-bold text-slate-700 dark:text-slate-300">Authorized Source Type</span>
            <select
              value={sourceType}
              onChange={e => setSourceType(e.target.value as AuthorizedEodSourceType)}
              className="w-full px-3 py-2 rounded-lg bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border"
            >
              <option value="AUTHORIZED_NSE_UDIFF" disabled={exchange !== 'NSE'}>
                AUTHORIZED_NSE_UDIFF
              </option>
              <option value="AUTHORIZED_BSE_UDIFF" disabled={exchange !== 'BSE'}>
                AUTHORIZED_BSE_UDIFF
              </option>
              <option value="EXCHANGE_LICENSED_CSV">EXCHANGE_LICENSED_CSV</option>
            </select>
          </label>

          <label className="space-y-1.5">
            <span className="font-bold text-slate-700 dark:text-slate-300">
              Fallback Trade Date (optional)
            </span>
            <input
              type="date"
              value={fallbackTradeDate}
              onChange={e => setFallbackTradeDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
          <label className="space-y-1.5">
            <span className="font-bold text-slate-700 dark:text-slate-300">Source Attribution Label</span>
            <input
              type="text"
              value={sourceAttribution}
              onChange={e => setSourceAttribution(e.target.value)}
              placeholder={`${exchange} India Authorized UDiFF Bhavcopy (Admin Import)`}
              className="w-full px-3 py-2 rounded-lg bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border"
            />
          </label>

          <label className="space-y-1.5">
            <span className="font-bold text-slate-700 dark:text-slate-300">Select Local CSV File</span>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={e => void handleFileUpload(e)}
              className="w-full text-xs file:mr-3 file:px-3 file:py-1.5 file:rounded-lg file:border-0 file:bg-[#0B192C] file:text-white file:font-bold"
            />
          </label>
        </div>

        <label className="block space-y-1.5 text-xs font-mono">
          <span className="font-bold text-slate-700 dark:text-slate-300">
            CSV Content (UDiFF or Legacy Bhavcopy)
          </span>
          <textarea
            value={csvText}
            onChange={e => setCsvText(e.target.value)}
            rows={6}
            placeholder="TradDt,ISIN,TckrSymb,SctySrs,OpnPric,HghPric,LwPric,ClsPric,PrvsClsgPric,TtlTradgVol"
            className="w-full px-3 py-2 rounded-lg bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border font-mono text-[11px]"
          />
        </label>

        {/* Live Client Validation Preview */}
        {preview && (
          <div
            className={`p-4 rounded-xl border text-xs font-mono space-y-2 ${
              preview.ok
                ? 'bg-emerald-500/5 border-emerald-500/30 text-emerald-900 dark:text-emerald-200'
                : 'bg-red-500/5 border-red-500/30 text-red-800 dark:text-red-300'
            }`}
          >
            {preview.ok ? (
              <>
                <div className="font-bold">
                  Preview Valid ({preview.formatDetected}) · Trade Date: {preview.tradeDate} ·{' '}
                  {preview.quotes.length} / 65 master equities matched ·{' '}
                  {preview.skippedUnlistedCount} non-master/series rows skipped ·{' '}
                  {preview.rejectedRows.length} rejected
                </div>
                <div className="flex flex-wrap gap-1.5 text-[10px]">
                  {preview.quotes.slice(0, 10).map(q => (
                    <span
                      key={q.isin}
                      className="px-2 py-0.5 rounded bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border text-slate-700 dark:text-slate-200"
                    >
                      {q.symbol}: ₹{q.close.toFixed(2)}
                    </span>
                  ))}
                  {preview.quotes.length > 10 && (
                    <span className="text-slate-500">+{preview.quotes.length - 10} more</span>
                  )}
                </div>
              </>
            ) : (
              <div>Validation error: {preview.error}</div>
            )}
          </div>
        )}

        {/* Compliance Attestation */}
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 space-y-3 text-xs">
          <label className="flex items-start gap-2.5 cursor-pointer font-sans text-amber-950 dark:text-amber-200">
            <input
              type="checkbox"
              checked={authorizationConfirmed}
              onChange={e => setAuthorizationConfirmed(e.target.checked)}
              className="mt-0.5"
            />
            <span>
              <strong>Authorized Source Confirmation (Required):</strong> I confirm this file was obtained from an authorized exchange/licensed provider and was not obtained via prohibited scraping or unofficial endpoints.
            </span>
          </label>

          <label className="flex items-start gap-2.5 cursor-pointer font-sans text-amber-950 dark:text-amber-200">
            <input
              type="checkbox"
              checked={redistributionPermitted}
              onChange={e => setRedistributionPermitted(e.target.checked)}
              className="mt-0.5"
            />
            <span>
              <strong>Written Redistribution Permission Granted (Default OFF):</strong> Leave unchecked for restricted academic/demo use only. Enable only if you hold written exchange redistribution permission or an active display licence.
            </span>
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono">
            <input
              type="text"
              value={licenseReference}
              onChange={e => setLicenseReference(e.target.value)}
              placeholder={
                redistributionPermitted
                  ? 'Required: Written permission / licence reference ID'
                  : 'Optional: Internal authorization note / reference'
              }
              className="px-3 py-2 rounded-lg bg-white dark:bg-dark-card border border-amber-300 dark:border-amber-500/40 text-xs"
            />
            <input
              type="text"
              value={authorizationNote}
              onChange={e => setAuthorizationNote(e.target.value)}
              placeholder="Audit trail note (e.g., Mentor demo Dec 2026)"
              className="px-3 py-2 rounded-lg bg-white dark:bg-dark-card border border-amber-300 dark:border-amber-500/40 text-xs"
            />
          </div>
        </div>

        {submitMessage && (
          <div
            className={`p-3.5 rounded-xl border text-xs font-mono space-y-1 ${
              submitMessage.kind === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
                : 'bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-300'
            }`}
          >
            <div className="flex items-center gap-2 font-bold">
              {submitMessage.kind === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              )}
              <span>{submitMessage.text}</span>
            </div>
            {submitMessage.note && <div className="text-[11px] opacity-90">{submitMessage.note}</div>}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting || !preview?.ok || !authorizationConfirmed}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-mono text-xs font-bold disabled:opacity-40"
          >
            <FileUp className="w-4 h-4" />
            <span>{submitting ? 'Importing...' : 'Import Authorized EOD Snapshot'}</span>
          </button>
        </div>
      </form>

      {/* Existing Snapshots Table */}
      <div className="rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-dark-border flex items-center justify-between text-xs font-mono">
          <span className="font-bold text-slate-800 dark:text-slate-200">
            Stored Authorized Snapshots ({summary?.count ?? 0})
          </span>
          {listError && <span className="text-red-600 dark:text-red-400">{listError}</span>}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-paper-50 dark:bg-dark-surface border-b border-slate-200 dark:border-dark-border text-slate-500">
              <tr>
                <th className="py-3 px-4">Snapshot ID</th>
                <th className="py-3 px-4">Exchange</th>
                <th className="py-3 px-4">Trade Date</th>
                <th className="py-3 px-4">Matched</th>
                <th className="py-3 px-4">Source Type</th>
                <th className="py-3 px-4">Redistribution</th>
                <th className="py-3 px-4 text-right">Revoke</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-dark-border/50">
              {!summary || summary.snapshots.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 px-4 text-center text-slate-400">
                    No authorized EOD snapshots stored yet. Public users see &ldquo;EOD Data Pending Authorization&rdquo;.
                  </td>
                </tr>
              ) : (
                summary.snapshots.map(s => (
                  <tr key={s.snapshotId} className="hover:bg-paper-50 dark:hover:bg-dark-surface/50">
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{s.snapshotId}</td>
                    <td className="py-3 px-4">{s.exchange}</td>
                    <td className="py-3 px-4">{s.tradeDate}</td>
                    <td className="py-3 px-4">{s.matchedCount} / 65</td>
                    <td className="py-3 px-4 text-[11px]">{s.sourceType}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                          s.redistributionPermitted
                            ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                            : 'bg-amber-500/10 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        {s.redistributionPermitted ? 'ATTESTED' : 'RESTRICTED'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => void handleDeleteSnapshot(s.snapshotId)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500/20 font-bold"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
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

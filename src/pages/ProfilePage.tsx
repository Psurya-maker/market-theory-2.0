import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useProgress } from '../hooks/useProgress';
import {
  User,
  Mail,
  Calendar,
  LogOut,
  Trash2,
  Edit2,
  Check,
  ShieldCheck,
  Award,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { userProfile, user, signOutUser, updateDisplayName, deleteAccount } = useAuth();
  const { completedLessonsCount, quizzesTakenCount, bookmarks } = useProgress();
  const navigate = useNavigate();

  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(userProfile?.displayName || '');
  const [nameUpdated, setNameUpdated] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleNameSave = async () => {
    if (!nameInput.trim()) return;
    await updateDisplayName(nameInput.trim());
    setEditingName(false);
    setNameUpdated(true);
    setTimeout(() => setNameUpdated(false), 2000);
  };

  const handleLogout = async () => {
    await signOutUser();
    navigate('/');
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await deleteAccount();
      navigate('/');
    } catch (e) {
      console.error(e);
      setDeleting(false);
    }
  };

  const displayName = userProfile?.displayName || (user as any)?.displayName || 'Market Learner';
  const email = userProfile?.email || (user as any)?.email || 'Anonymous';
  const joinedDate = userProfile?.createdAt
    ? new Date(userProfile.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    : 'Recent Learner';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-sans uppercase">
          Learner Profile
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
          Manage your account credentials, cloud synchronization, and privacy preferences.
        </p>
      </div>

      {/* Profile Card */}
      <div className="p-8 rounded-3xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-sm space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 pb-6 border-b border-slate-100 dark:border-dark-border/60">
          {/* Avatar Icon */}
          <div className="w-20 h-20 rounded-2xl bg-emerald-500/10 border-2 border-emerald-500/30 flex items-center justify-center text-emerald-500 text-3xl font-extrabold font-mono shrink-0 shadow-glow-emerald/20">
            {displayName[0]?.toUpperCase() || 'M'}
          </div>

          {/* Name & Details */}
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-3">
              {editingName ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={e => setNameInput(e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-dark-surface border border-slate-300 dark:border-dark-border text-sm font-bold text-slate-900 dark:text-white"
                  />
                  <button
                    onClick={handleNameSave}
                    className="p-1.5 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 transition-colors"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white font-sans">
                    {displayName}
                  </h2>
                  <button
                    onClick={() => {
                      setNameInput(displayName);
                      setEditingName(true);
                    }}
                    className="p-1 text-slate-400 hover:text-emerald-500 transition-colors"
                    title="Edit Name"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                </div>
              )}
              {nameUpdated && (
                <span className="text-[11px] font-mono text-emerald-500 font-bold">
                  Updated ✓
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                {email}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Joined {joinedDate}
              </span>
            </div>
          </div>
        </div>

        {/* Learning Statistics Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border font-mono">
            <span className="text-[10px] text-slate-400 uppercase block">Lessons Completed</span>
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 block">
              {completedLessonsCount}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border font-mono">
            <span className="text-[10px] text-slate-400 uppercase block">Quizzes Taken</span>
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 block">
              {quizzesTakenCount}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border font-mono">
            <span className="text-[10px] text-slate-400 uppercase block">Saved Bookmarks</span>
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 block">
              {bookmarks.length}
            </span>
          </div>
        </div>

        {/* Actions & Account Management */}
        <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-dark-border/60">
          <h3 className="text-xs font-mono uppercase tracking-widest text-slate-400 font-bold">
            Account Actions
          </h3>

          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={handleLogout}
              className="px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-dark-surface hover:bg-slate-200 dark:hover:bg-dark-border text-slate-700 dark:text-slate-200 text-xs font-mono font-bold flex items-center gap-2 transition-colors border border-slate-200 dark:border-dark-border"
            >
              <LogOut className="w-4 h-4 text-slate-500" />
              <span>Sign Out</span>
            </button>

            <Link
              to="/forgot-password"
              className="px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-dark-surface hover:bg-slate-200 dark:hover:bg-dark-border text-slate-700 dark:text-slate-200 text-xs font-mono font-bold flex items-center gap-2 transition-colors border border-slate-200 dark:border-dark-border"
            >
              <span>Change Password</span>
            </Link>

            <button
              onClick={() => setDeleteConfirmOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-mono font-bold flex items-center gap-2 transition-colors border border-rose-500/30"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete Account</span>
            </button>
          </div>
        </div>
      </div>

      {/* DELETE ACCOUNT CONFIRMATION MODAL */}
      {deleteConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border p-8 shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h4 className="font-bold text-slate-900 dark:text-white font-sans text-lg">
                Permanently Delete Account?
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                This permanently deletes your Market Theory account, cloud-synced progress, quiz history, and simulator portfolio. This action cannot be reversed.
              </p>
            </div>

            <div className="flex gap-3 pt-3">
              <button
                onClick={() => setDeleteConfirmOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 dark:bg-dark-card hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-mono text-xs font-bold"
              >
                Cancel
              </button>
              <button
                disabled={deleting}
                onClick={handleDeleteAccount}
                className="flex-1 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-mono text-xs font-bold shadow-md shadow-rose-500/20 disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Delete Everything'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

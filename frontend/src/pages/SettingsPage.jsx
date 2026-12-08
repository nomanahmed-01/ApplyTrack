import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Moon, Shield, Sun, Trash2, User } from 'lucide-react';
import { authApi } from '../api/authApi';
import { getErrorMessage } from '../api/client';
import PageHeader from '../components/common/PageHeader';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function SettingsPage() {
  const { user, setUser, logout } = useAuth();
  const { darkMode, setTheme } = useTheme();
  const navigate = useNavigate();

  const [profile, setProfile] = useState({ name: '', email: '', targetRole: '' });
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    if (user) {
      setProfile({
        name: user.name || '',
        email: user.email || '',
        targetRole: user.targetRole || '',
      });
    }
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setStatusMessage({ type: '', text: '' });
    try {
      const data = await authApi.updateProfile({
        ...profile,
        themePreference: darkMode ? 'dark' : 'light',
      });
      setUser(data.user);
      setStatusMessage({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: getErrorMessage(err, 'Failed to update profile.'),
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    setStatusMessage({ type: '', text: '' });
    if (passwords.newPassword !== passwords.confirmPassword) {
      setStatusMessage({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    setSavingPassword(true);
    try {
      await authApi.updatePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setStatusMessage({ type: 'success', text: 'Password updated successfully.' });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: getErrorMessage(err, 'Failed to update password.'),
      });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleThemeChange = async (mode) => {
    setTheme(mode);
    try {
      const data = await authApi.updateProfile({ themePreference: mode });
      setUser(data.user);
    } catch {
      // Local theme already applied; ignore background sync error.
    }
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      'This will permanently delete your account, job applications, resumes, and reminders. Continue?'
    );
    if (!confirmed) return;

    setDeletingAccount(true);
    try {
      await authApi.deleteAccount();
      logout();
      navigate('/login', { replace: true });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: getErrorMessage(err, 'Failed to delete account.'),
      });
      setDeletingAccount(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your profile, password, appearance, and account settings."
      />

      {statusMessage.text && (
        <div
          className={`rounded-lg border px-4 py-3 text-sm ${
            statusMessage.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300'
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleProfileSave} className="card space-y-4 p-6">
          <div className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
            <User className="h-4 w-4 text-brand-600 dark:text-brand-400" />
            <h2>Profile Information</h2>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Full Name
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Email Address
            </label>
            <input
              type="email"
              required
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Target Role
            </label>
            <input
              type="text"
              value={profile.targetRole}
              onChange={(e) => setProfile({ ...profile, targetRole: e.target.value })}
              placeholder="e.g. Full-Stack Developer"
              className="input-field"
            />
          </div>

          <button type="submit" disabled={savingProfile} className="btn-primary">
            {savingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{savingProfile ? 'Saving...' : 'Save Profile'}</span>
          </button>
        </form>

        <form onSubmit={handlePasswordSave} className="card space-y-4 p-6">
          <div className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
            <Shield className="h-4 w-4 text-brand-600 dark:text-brand-400" />
            <h2>Change Password</h2>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Current Password
            </label>
            <input
              type="password"
              required
              value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
              placeholder="••••••••"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              New Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
              placeholder="Minimum 8 characters"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={passwords.confirmPassword}
              onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
              placeholder="Re-enter new password"
              className="input-field"
            />
          </div>

          <button type="submit" disabled={savingPassword} className="btn-primary">
            {savingPassword && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{savingPassword ? 'Updating...' : 'Update Password'}</span>
          </button>
        </form>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Appearance</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Choose how ApplyTrack looks across your workspace.
          </p>

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => handleThemeChange('light')}
              className={!darkMode ? 'btn-primary' : 'btn-secondary'}
            >
              <Sun className="h-4 w-4" />
              <span>Light Mode</span>
            </button>
            <button
              type="button"
              onClick={() => handleThemeChange('dark')}
              className={darkMode ? 'btn-primary' : 'btn-secondary'}
            >
              <Moon className="h-4 w-4" />
              <span>Dark Mode</span>
            </button>
          </div>
        </div>

        <div className="card border-rose-200/80 p-6 dark:border-rose-900/60">
          <h2 className="text-base font-semibold text-rose-600 dark:text-rose-400">Danger Zone</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Permanently remove your ApplyTrack account and all tracked job data.
          </p>
          <button
            type="button"
            disabled={deletingAccount}
            onClick={handleDeleteAccount}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-700 disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" />
            <span>{deletingAccount ? 'Deleting...' : 'Delete Account'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

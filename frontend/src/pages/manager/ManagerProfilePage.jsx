import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import managerService from '../../services/managerService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import { Briefcase, Mail, Phone, Building, Edit2, CheckCircle2 } from 'lucide-react';

export const ManagerProfilePage = () => {
  const { user, updateUser } = useAuth();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ name: '', contact: '', organization: '', password: '' });
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [saving, setSaving] = useState(false);

  const currentManagerId = user?.id || user?.userId;

  useEffect(() => {
    const fetchProfile = async () => {
      if (!currentManagerId) {
        setProfile(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const data = await managerService.getManagerProfile(currentManagerId);
        setProfile(data);
        setFormData({
          name: data.name || '',
          contact: data.contact || '',
          organization: data.organization || '',
          password: data.password || ''
        });
      } catch (err) {
        setError(err.message || 'Failed to retrieve organizer profile.');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [currentManagerId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const payload = {
        name: formData.name.trim(),
        email: profile.email,
        contact: formData.contact.trim(),
        organization: formData.organization.trim()
      };
      if (formData.password && formData.password.trim()) {
        payload.password = formData.password.trim();
      }

      await managerService.updateManagerProfile(user.id || user.userId, payload);
      setProfile((prev) => ({ ...prev, ...payload }));
      updateUser({ name: payload.name });
      setFormData((prev) => ({ ...prev, password: '' }));
      setIsEditing(false);
      setSuccessMsg('Organizer profile updated successfully!');
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-slate-50 min-h-screen py-12">
        <div className="container mx-auto px-4 max-w-xl">
          <LoadingSpinner text="Loading organizer profile..." fullScreen />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen py-10">
      <div className="container mx-auto px-4 max-w-xl">
        <div className="mb-6">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
            SETTINGS
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-2 mb-1">
            Organizer Profile
          </h1>
          <p className="text-xs text-slate-500">
            Manage your agency branding, contact email, and host information.
          </p>
        </div>

        <ErrorAlert message={error} onClose={() => setError(null)} />

        {successMsg && (
          <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-semibold mb-4">
            <CheckCircle2 size={16} />
            <span>{successMsg}</span>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-xs">
          <div className="flex items-center justify-between pb-6 mb-6 border-b border-gray-100">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-sky-600 text-white flex items-center justify-center text-xl font-bold shadow-xs">
                {(profile?.name || user?.name || 'M').charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">{profile?.name || user?.name}</h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className="bg-sky-50 text-sky-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-sky-100">
                    ORGANIZER
                  </span>
                  <span className="text-slate-400 text-xs font-medium">
                    {profile?.organization || 'Independent'}
                  </span>
                </div>
              </div>
            </div>

            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-white border border-gray-300 hover:bg-gray-50 transition-colors cursor-pointer"
              >
                <Edit2 size={13} />
                <span>Edit</span>
              </button>
            )}
          </div>

          {isEditing ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Organizer Name
                </label>
                <input
                  type="text"
                  className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-slate-800 focus:border-indigo-600 outline-none"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Email Address (Read-only)
                </label>
                <input
                  type="email"
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm text-slate-500 cursor-not-allowed"
                  value={profile?.email || ''}
                  disabled
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Phone Contact
                </label>
                <input
                  type="tel"
                  className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-slate-800 focus:border-indigo-600 outline-none"
                  value={formData.contact}
                  onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Agency / Organization Name
                </label>
                <input
                  type="text"
                  className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-slate-800 focus:border-indigo-600 outline-none"
                  value={formData.organization}
                  onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  New Password <span className="text-slate-400 font-normal lowercase">(optional — leave blank to keep current)</span>
                </label>
                <input
                  type="password"
                  placeholder="Enter new password to change"
                  className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-slate-800 focus:border-indigo-600 outline-none"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </div>

              <div className="flex gap-2 justify-end pt-3">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer"
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 cursor-pointer"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Updates'}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="flex items-center gap-3 py-2">
                <Mail size={16} className="text-indigo-600 shrink-0" />
                <div>
                  <span className="text-slate-400 block font-medium">Email</span>
                  <span className="text-slate-800 font-semibold text-sm">{profile?.email}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 py-2 border-t border-gray-100">
                <Phone size={16} className="text-sky-600 shrink-0" />
                <div>
                  <span className="text-slate-400 block font-medium">Phone</span>
                  <span className="text-slate-800 font-semibold text-sm">{profile?.contact || 'Not provided'}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 py-2 border-t border-gray-100">
                <Building size={16} className="text-emerald-600 shrink-0" />
                <div>
                  <span className="text-slate-400 block font-medium">Agency / Organization</span>
                  <span className="text-slate-800 font-semibold text-sm">{profile?.organization || 'Not provided'}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ManagerProfilePage;

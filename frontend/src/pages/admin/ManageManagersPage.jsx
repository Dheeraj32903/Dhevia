import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import adminService from '../../services/adminService';
import eventService from '../../services/eventService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import Modal from '../../components/common/Modal';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import AdminSearchInput from '../../components/admin/AdminSearchInput';
import AdminEmptyState from '../../components/admin/AdminEmptyState';
import {
  UsersRound,
  UserPlus,
  Trash2,
  Pencil,
  AlertTriangle,
  CheckCircle2,
  Building2,
  Calendar,
  Eye,
  Mail,
  Phone,
  Lock,
  Tag
} from 'lucide-react';

export const ManageManagersPage = () => {
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Add Manager Modal state
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [submittingAdd, setSubmittingAdd] = useState(false);
  const [addForm, setAddForm] = useState({
    name: '',
    email: '',
    password: '',
    contact: '',
    organization: ''
  });

  // Edit Manager Modal state
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [submittingEdit, setSubmittingEdit] = useState(false);
  const [managerToEdit, setManagerToDelete] = useState(null);
  const [editForm, setEditForm] = useState({
    id: null,
    name: '',
    email: '',
    password: '',
    contact: '',
    organization: ''
  });

  // Hosted Events Modal state
  const [eventsModalOpen, setEventsModalOpen] = useState(false);
  const [selectedManager, setSelectedManager] = useState(null);
  const [hostedEvents, setHostedEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(false);

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [managerToDelete, setManagerToDeleteItem] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchManagers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getAllManagers();
      setManagers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Failed to fetch event organizers.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchManagers();
  }, []);

  // Handle Add Manager
  const handleOpenAddModal = () => {
    setAddForm({
      name: '',
      email: '',
      password: '',
      contact: '',
      organization: ''
    });
    setAddModalOpen(true);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!addForm.name || !addForm.email || !addForm.password || !addForm.contact) {
      setError('Please fill in all required fields.');
      return;
    }

    setSubmittingAdd(true);
    setError(null);
    try {
      const payload = {
        name: addForm.name.trim(),
        email: addForm.email.trim(),
        password: addForm.password,
        contact: addForm.contact.trim(),
        organization: addForm.organization.trim() || 'Independent Host'
      };

      const newManager = await adminService.addManager(payload);
      setManagers((prev) => [newManager, ...prev]);
      setAddModalOpen(false);
      setSuccessMsg(`Event Manager "${payload.name}" added successfully.`);
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err) {
      setError(err.message || 'Failed to add new event manager.');
    } finally {
      setSubmittingAdd(false);
    }
  };

  // Handle Edit Manager
  const handleOpenEditModal = (m) => {
    setEditForm({
      id: m.id,
      name: m.name || '',
      email: m.email || '',
      password: '', // blank initially
      contact: m.contact || '',
      organization: m.organization || ''
    });
    setEditModalOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editForm.name || !editForm.email || !editForm.contact) {
      setError('Name, email, and contact are required.');
      return;
    }

    setSubmittingEdit(true);
    setError(null);
    try {
      const payload = {
        name: editForm.name.trim(),
        email: editForm.email.trim(),
        contact: editForm.contact.trim(),
        organization: editForm.organization.trim() || 'Independent Host'
      };
      if (editForm.password && editForm.password.trim()) {
        payload.password = editForm.password.trim();
      }

      const updated = await adminService.updateManager(editForm.id, payload);
      setManagers((prev) =>
        prev.map((item) => (item.id === editForm.id ? { ...item, ...updated } : item))
      );
      setEditModalOpen(false);
      setSuccessMsg(`Organizer "${payload.name}" updated successfully.`);
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err) {
      setError(err.message || 'Failed to update event manager.');
    } finally {
      setSubmittingEdit(false);
    }
  };

  // View Hosted Events for a Manager
  const handleViewHostedEvents = async (m) => {
    setSelectedManager(m);
    setEventsModalOpen(true);
    setLoadingEvents(true);
    try {
      const data = await eventService.getEventsByManager(m.id);
      setHostedEvents(Array.isArray(data) ? data : []);
    } catch (err) {
      setHostedEvents([]);
    } finally {
      setLoadingEvents(false);
    }
  };

  // Delete confirmation & action
  const confirmDelete = (manager) => {
    setManagerToDeleteItem(manager);
    setDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (!managerToDelete) return;
    setDeleting(true);
    setError(null);
    try {
      const response = await adminService.deleteManager(managerToDelete.id);
      setManagers((prev) => prev.filter((m) => m.id !== managerToDelete.id));
      setDeleteModalOpen(false);
      setManagerToDeleteItem(null);
      setSuccessMsg(
        typeof response === 'string'
          ? response
          : 'Organizer account deleted successfully.'
      );
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err) {
      setError(err.message || 'Failed to delete event manager. Active events may be assigned to this account.');
    } finally {
      setDeleting(false);
    }
  };

  const formatINR = (amt) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amt || 0);
  };

  const filteredManagers = managers.filter((m) =>
    m.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.organization?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      {/* Header with "+ Add Event Manager" action button */}
      <AdminPageHeader
        title="Organizers"
        subtitle="Register, inspect, and manage event managers and organizer host agencies."
        badge={`${managers.length} Registered Organizers`}
        actions={
          <button
            type="button"
            onClick={handleOpenAddModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs hover:shadow-sm transition-all cursor-pointer"
          >
            <UserPlus size={15} />
            <span>Add Event Manager</span>
          </button>
        }
      />

      <ErrorAlert message={error} onClose={() => setError(null)} />

      {successMsg && (
        <div className="flex items-center gap-2 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold shadow-xs mb-6">
          <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* ONE Search Field */}
      <div className="bg-white rounded-2xl border border-gray-200/90 p-4 shadow-xs mb-6">
        <div className="max-w-md">
          <AdminSearchInput
            placeholder="Search organizers by name, email, or organization..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onClear={() => setSearchTerm('')}
          />
        </div>
      </div>

      {/* Managers Table */}
      {loading ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-gray-200/90 shadow-xs">
          <LoadingSpinner text="Retrieving event organizers..." />
        </div>
      ) : filteredManagers.length > 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50/80 text-slate-500 font-semibold border-b border-gray-200">
                  <th className="p-3.5 pl-5">Organizer</th>
                  <th className="p-3.5">Organization</th>
                  <th className="p-3.5">Email</th>
                  <th className="p-3.5">Contact</th>
                  <th className="p-3.5">Hosted Events</th>
                  <th className="p-3.5 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredManagers.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-3.5 pl-5">
                      <div className="font-bold text-slate-900">{m.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">ID: #{m.id}</div>
                    </td>
                    <td className="p-3.5">
                      <span className="inline-flex items-center gap-1 bg-sky-50 text-sky-700 font-medium px-2 py-0.5 rounded-md border border-sky-100 text-[10px]">
                        <Building2 size={10} />
                        <span>{m.organization || 'Independent Host'}</span>
                      </span>
                    </td>
                    <td className="p-3.5 text-slate-600 font-medium">
                      {m.email}
                    </td>
                    <td className="p-3.5 text-slate-600">
                      {m.contact || 'N/A'}
                    </td>
                    <td className="p-3.5">
                      <button
                        type="button"
                        onClick={() => handleViewHostedEvents(m)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-700 bg-white border border-gray-200 hover:border-indigo-300 hover:text-indigo-600 transition-colors cursor-pointer"
                        title="View events organized by this manager"
                      >
                        <Calendar size={12} className="text-indigo-600" />
                        <span>View Events</span>
                      </button>
                    </td>
                    <td className="p-3.5 pr-5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(m)}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                          title="Edit Event Manager Details"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => confirmDelete(m)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Delete Organizer"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <AdminEmptyState
          icon={UsersRound}
          title="No organizers found."
          description={
            searchTerm
              ? `No organizer profiles match "${searchTerm}".`
              : 'There are currently no registered event organizers in the system.'
          }
          action={
            <button
              type="button"
              onClick={handleOpenAddModal}
              className="mt-2 inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              <UserPlus size={14} />
              <span>Add First Organizer</span>
            </button>
          }
        />
      )}

      {/* 1. Add Event Manager Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => !submittingAdd && setAddModalOpen(false)}
        title="Register New Event Manager"
        footer={
          <>
            <button
              type="button"
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => setAddModalOpen(false)}
              disabled={submittingAdd}
            >
              Cancel
            </button>
            <button
              type="button"
              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 cursor-pointer shadow-xs transition-colors disabled:opacity-50"
              onClick={handleAddSubmit}
              disabled={submittingAdd}
            >
              {submittingAdd ? 'Adding Manager...' : 'Add Event Manager'}
            </button>
          </>
        }
      >
        <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs text-left">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Full Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Vikramaditya Rao"
              value={addForm.name}
              onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-gray-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Email Address *
            </label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                placeholder="manager@agency.com"
                value={addForm.email}
                onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-gray-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Initial Password *
            </label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                required
                placeholder="Secure password for manager login"
                value={addForm.password}
                onChange={(e) => setAddForm({ ...addForm, password: e.target.value })}
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-gray-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Phone / Contact *
            </label>
            <div className="relative">
              <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="tel"
                required
                placeholder="+91 98765 43210"
                value={addForm.contact}
                onChange={(e) => setAddForm({ ...addForm, contact: e.target.value })}
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-gray-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Organization / Agency Name
            </label>
            <div className="relative">
              <Building2 size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="e.g. Apex Productions, Shreyas Media"
                value={addForm.organization}
                onChange={(e) => setAddForm({ ...addForm, organization: e.target.value })}
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-gray-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 outline-none transition-all"
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* 2. Edit Event Manager Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => !submittingEdit && setEditModalOpen(false)}
        title="Edit Event Manager Details"
        footer={
          <>
            <button
              type="button"
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => setEditModalOpen(false)}
              disabled={submittingEdit}
            >
              Cancel
            </button>
            <button
              type="button"
              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 cursor-pointer shadow-xs transition-colors disabled:opacity-50"
              onClick={handleEditSubmit}
              disabled={submittingEdit}
            >
              {submittingEdit ? 'Saving Changes...' : 'Save Changes'}
            </button>
          </>
        }
      >
        <form onSubmit={handleEditSubmit} className="space-y-3.5 text-xs text-left">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-gray-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Email Address *
            </label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                value={editForm.email}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-gray-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Password
            </label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                placeholder="Leave blank or enter new password"
                value={editForm.password}
                onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-gray-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Phone / Contact *
            </label>
            <div className="relative">
              <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="tel"
                required
                value={editForm.contact}
                onChange={(e) => setEditForm({ ...editForm, contact: e.target.value })}
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-gray-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Organization / Agency Name
            </label>
            <div className="relative">
              <Building2 size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={editForm.organization}
                onChange={(e) => setEditForm({ ...editForm, organization: e.target.value })}
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-gray-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 outline-none transition-all"
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* 3. Hosted Events by Manager Modal */}
      <Modal
        isOpen={eventsModalOpen}
        onClose={() => setEventsModalOpen(false)}
        title={`Events Hosted by ${selectedManager?.name || 'Organizer'}`}
        footer={
          <button
            type="button"
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors"
            onClick={() => setEventsModalOpen(false)}
          >
            Close
          </button>
        }
      >
        {loadingEvents ? (
          <div className="py-8 text-center">
            <LoadingSpinner text="Retrieving hosted events catalog..." />
          </div>
        ) : hostedEvents.length > 0 ? (
          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {hostedEvents.map((evt) => (
              <div
                key={evt.id}
                className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-bold text-slate-900">{evt.title}</div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-700 font-semibold px-2 py-0.5 rounded-md border border-indigo-100 text-[10px]">
                      <Tag size={10} />
                      {evt.category || 'General'}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {evt.date} • {evt.location}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    Seats: {evt.availableSeats} / {evt.totalSeats} available
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-extrabold text-slate-900">{formatINR(evt.price)}</div>
                  <Link
                    to={`/events/${evt.id}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:underline mt-1"
                  >
                    <span>View Listing</span>
                    <Eye size={12} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center text-slate-400 text-xs">
            No published events found for this organizer yet.
          </div>
        )}
      </Modal>

      {/* 4. Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => !deleting && setDeleteModalOpen(false)}
        title="Delete organizer?"
        footer={
          <>
            <button
              type="button"
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => setDeleteModalOpen(false)}
              disabled={deleting}
            >
              Cancel
            </button>
            <button
              type="button"
              className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 rounded-xl hover:bg-rose-700 cursor-pointer shadow-xs transition-colors disabled:opacity-50"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? 'Deleting...' : 'Delete Organizer'}
            </button>
          </>
        }
      >
        <div className="flex gap-3.5 items-start">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <AlertTriangle size={22} />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 mb-1">
              Delete "{managerToDelete?.name}"?
            </p>
            <p className="text-xs text-slate-500 leading-relaxed">
              Active events organized by this host account may cause the database to block deletion to protect event data.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ManageManagersPage;

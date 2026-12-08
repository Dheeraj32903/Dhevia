import React, { useState, useEffect } from 'react';
import adminService from '../../services/adminService';
import { eventService } from '../../services/eventService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import Modal from '../../components/common/Modal';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import AdminSearchInput from '../../components/admin/AdminSearchInput';
import AdminEmptyState from '../../components/admin/AdminEmptyState';
import {
  CalendarDays,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Eye,
  MapPin,
  Tag,
  Clock,
  Users,
  Building,
  User,
  Ticket
} from 'lucide-react';

export const ManageEventsPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // View modal state
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [eventToDelete, setEventToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchEvents = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getAllEvents();
      setEvents(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Failed to retrieve events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleViewEvent = async (event) => {
    setSelectedEvent(event);
    setViewModalOpen(true);
    try {
      setLoadingDetails(true);
      const full = await eventService.getEventById(event.id);
      if (full) {
        setSelectedEvent(full);
      }
    } catch {
      // Keep existing event data
    } finally {
      setLoadingDetails(false);
    }
  };

  const confirmDelete = (event) => {
    setEventToDelete(event);
    setDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (!eventToDelete) return;
    setDeleting(true);
    setError(null);
    try {
      await adminService.deleteEvent(eventToDelete.id);
      setEvents((prev) => prev.filter((e) => e.id !== eventToDelete.id));
      setDeleteModalOpen(false);
      setEventToDelete(null);
      setSuccessMsg('Event deleted successfully.');
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err) {
      setError(err.message || 'Failed to delete event. Customer bookings may reference it.');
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

  const filteredEvents = events.filter((e) =>
    e.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      {/* Header */}
      <AdminPageHeader
        title="Events"
        subtitle="Manage events across the Dhevia platform."
        badge={`${events.length} Catalog Events`}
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
            placeholder="Search events by title, category, or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onClear={() => setSearchTerm('')}
          />
        </div>
      </div>

      {/* Events Table */}
      {loading ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-gray-200/90 shadow-xs">
          <LoadingSpinner text="Retrieving events catalog..." />
        </div>
      ) : filteredEvents.length > 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50/80 text-slate-500 font-semibold border-b border-gray-200">
                  <th className="p-3.5 pl-5">Event</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Date</th>
                  <th className="p-3.5">Location</th>
                  <th className="p-3.5">Available Seats</th>
                  <th className="p-3.5">Price</th>
                  <th className="p-3.5">Organizer</th>
                  <th className="p-3.5 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredEvents.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-3.5 pl-5 font-bold text-slate-900 max-w-xs">
                      <div className="truncate font-semibold">{e.title}</div>
                      <div className="text-[10px] text-slate-400 font-mono font-normal">ID: #{e.id}</div>
                    </td>
                    <td className="p-3.5">
                      <span className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-700 font-semibold px-2 py-0.5 rounded-md border border-indigo-100 text-[10px]">
                        <Tag size={10} />
                        {e.category || 'General'}
                      </span>
                    </td>
                    <td className="p-3.5 text-slate-600 whitespace-nowrap">
                      {e.date}
                    </td>
                    <td className="p-3.5 text-slate-600">
                      <div className="flex items-center gap-1 text-slate-600">
                        <MapPin size={12} className="text-slate-400 shrink-0" />
                        <span className="truncate max-w-[160px]">{e.location}</span>
                      </div>
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          e.availableSeats > 10
                            ? 'bg-emerald-100 text-emerald-800'
                            : e.availableSeats > 0
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {e.availableSeats} of {e.totalSeats || e.availableSeats} left
                      </span>
                    </td>
                    <td className="p-3.5 font-extrabold text-slate-900 whitespace-nowrap">
                      {formatINR(e.price)}
                    </td>
                    <td className="p-3.5 text-slate-600 font-medium">
                      {e.organizer || e.eventManager?.name || 'Verified Host'}
                    </td>
                    <td className="p-3.5 pr-5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => handleViewEvent(e)}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                          title="View event details"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => confirmDelete(e)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Delete Event"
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
          icon={CalendarDays}
          title="No events found."
          description={
            searchTerm
              ? `No events match "${searchTerm}". Try a different keyword.`
              : 'There are currently no events registered in the catalog.'
          }
        />
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => !deleting && setDeleteModalOpen(false)}
        title="Delete event?"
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
              {deleting ? 'Deleting...' : 'Delete Event'}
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
              Are you sure you want to delete this event?
            </p>
            <p className="text-xs text-slate-500 leading-relaxed">
              This will remove <span className="font-semibold text-slate-800">"{eventToDelete?.title}"</span> from the catalog. If attendee bookings reference this event, the database will maintain referential integrity.
            </p>
          </div>
        </div>
      </Modal>

      {/* Admin Event Details Modal */}
      <Modal
        isOpen={viewModalOpen}
        onClose={() => setViewModalOpen(false)}
        title="Event Details"
        maxWidth="max-w-2xl"
        footer={
          <button
            type="button"
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors"
            onClick={() => setViewModalOpen(false)}
          >
            Close
          </button>
        }
      >
        {loadingDetails && !selectedEvent?.description ? (
          <div className="py-8 text-center">
            <LoadingSpinner text="Loading event details..." />
          </div>
        ) : selectedEvent ? (
          <div className="space-y-4">
            {/* Header info */}
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-700 font-semibold px-2 py-0.5 rounded-md border border-indigo-100 text-[10px]">
                    <Tag size={10} />
                    {selectedEvent.category || 'General'}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">
                    Event ID: #{selectedEvent.id}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 leading-snug">
                  {selectedEvent.title || selectedEvent.name}
                </h3>
              </div>
              <div className="text-right shrink-0">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Ticket Price</div>
                <div className="text-base font-extrabold text-indigo-600">
                  {formatINR(selectedEvent.price)}
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                Description
              </h4>
              <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl border border-gray-100 whitespace-pre-line">
                {selectedEvent.description || 'No description provided for this event.'}
              </p>
            </div>

            {/* Schedule & Venue Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 bg-slate-50/80 rounded-xl border border-gray-100">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1">
                  <CalendarDays size={13} className="text-indigo-600" />
                  <span>Date & Schedule</span>
                </div>
                <div className="text-xs text-slate-900 font-medium">
                  {selectedEvent.date || selectedEvent.startDate || 'Upcoming'}
                </div>
                {(selectedEvent.time || selectedEvent.endDate) && (
                  <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                    <Clock size={11} className="text-slate-400" />
                    <span>
                      {selectedEvent.time ? `Starts: ${selectedEvent.time}` : ''}
                      {selectedEvent.endTimeOnly ? ` • Ends: ${selectedEvent.endTimeOnly}` : ''}
                    </span>
                  </div>
                )}
              </div>

              <div className="p-3 bg-slate-50/80 rounded-xl border border-gray-100">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1">
                  <MapPin size={13} className="text-indigo-600" />
                  <span>Venue & Location</span>
                </div>
                <div className="text-xs text-slate-900 font-medium">
                  {selectedEvent.location || selectedEvent.venue || 'Venue TBA'}
                </div>
              </div>
            </div>

            {/* Capacity & Seating Stats */}
            <div>
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Seat Inventory
              </h4>
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-gray-100">
                  <div className="text-[10px] text-slate-500 font-medium">Total Seats</div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">
                    {selectedEvent.totalSeats || selectedEvent.availableSeats || 0}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-100">
                  <div className="text-[10px] text-emerald-700 font-medium">Available Seats</div>
                  <div className="text-sm font-bold text-emerald-700 mt-0.5">
                    {selectedEvent.availableSeats ?? 0}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-indigo-50/70 border border-indigo-100">
                  <div className="text-[10px] text-indigo-700 font-medium">Booked Seats</div>
                  <div className="text-sm font-bold text-indigo-700 mt-0.5">
                    {Math.max(0, (selectedEvent.totalSeats || 0) - (selectedEvent.availableSeats ?? 0))}
                  </div>
                </div>
              </div>
            </div>

            {/* Host / Organizer Info */}
            <div className="p-3 bg-slate-50/80 rounded-xl border border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs shrink-0">
                  <Building size={14} />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">
                    {selectedEvent.organizer || selectedEvent.eventManager?.name || 'Verified Host'}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {selectedEvent.organization || selectedEvent.eventManager?.organization || 'Independent Host'}
                    {selectedEvent.eventManager?.email ? ` • ${selectedEvent.eventManager.email}` : ''}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
};

export default ManageEventsPage;

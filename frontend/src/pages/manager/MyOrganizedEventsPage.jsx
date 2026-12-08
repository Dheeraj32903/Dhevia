import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import eventService from '../../services/eventService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import Modal from '../../components/common/Modal';
import { Calendar, PlusCircle, Users, Edit3, Trash2, Search, AlertTriangle, ExternalLink } from 'lucide-react';

export const MyOrganizedEventsPage = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [eventToDelete, setEventToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const currentManagerId = user?.id || user?.userId;

  const fetchEvents = async () => {
    if (!currentManagerId) {
      setEvents([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await eventService.getEventsByManager(currentManagerId);
      setEvents(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Failed to retrieve your events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [currentManagerId]);

  const confirmDelete = (event) => {
    setEventToDelete(event);
    setDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (!eventToDelete) return;
    setDeleting(true);
    try {
      await eventService.deleteEvent(eventToDelete.id);
      setEvents((prev) => prev.filter((e) => e.id !== eventToDelete.id));
      setDeleteModalOpen(false);
      setEventToDelete(null);
    } catch (err) {
      setError(err.message || 'Failed to delete event. Customer bookings may reference it.');
    } finally {
      setDeleting(false);
    }
  };

  const filteredEvents = events.filter((e) =>
    e.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.location?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatINR = (amt) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amt || 0);
  };

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="container mx-auto px-4 lg:px-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
              ORGANIZER PORTAL
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2 mb-1">
              My Organized Events
            </h1>
            <p className="text-sm text-slate-500">
              Full control over your live listings, attendee rosters, and ticket inventory in INR (₹).
            </p>
          </div>

          <Link
            to="/manager/create-event"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-all"
          >
            <PlusCircle size={15} />
            <span>Publish New Event</span>
          </Link>
        </div>

        <ErrorAlert message={error} onClose={() => setError(null)} />

        {/* Search */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-xs mb-6">
          <div className="relative max-w-md">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by event title or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 border border-gray-200 rounded-lg pl-9 pr-4 py-2 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:border-indigo-600 outline-none"
            />
          </div>
        </div>

        {loading ? (
          <LoadingSpinner text="Retrieving events..." />
        ) : filteredEvents.length > 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-semibold border-b border-gray-200">
                    <th className="p-3.5 pl-5">ID</th>
                    <th className="p-3.5">Event Title</th>
                    <th className="p-3.5">Category</th>
                    <th className="p-3.5">Date & Venue</th>
                    <th className="p-3.5">Available Seats</th>
                    <th className="p-3.5">Price (₹)</th>
                    <th className="p-3.5 pr-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredEvents.map((e) => (
                    <tr key={e.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="p-3.5 pl-5 font-mono text-slate-400">#{e.id}</td>
                      <td className="p-3.5 font-bold text-slate-900">{e.title}</td>
                      <td className="p-3.5">
                        <span className="bg-indigo-50 text-indigo-700 font-semibold px-2 py-0.5 rounded-md border border-indigo-100 text-[10px]">
                          {e.category || 'General'}
                        </span>
                      </td>
                      <td className="p-3.5 text-slate-600">
                        <div>{e.date}</div>
                        <div className="text-slate-400 text-[11px]">{e.location}</div>
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            e.availableSeats > 0
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {e.availableSeats} of {e.totalSeats} Left
                        </span>
                      </td>
                      <td className="p-3.5 font-extrabold text-slate-900">{formatINR(e.price)}</td>
                      <td className="p-3.5 pr-5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            to={`/events/${e.id}`}
                            className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors"
                            title="View Public Page"
                          >
                            <ExternalLink size={14} />
                          </Link>

                          <Link
                            to={`/manager/events/${e.id}/attendees`}
                            className="px-2.5 py-1 text-[11px] font-semibold text-slate-700 bg-white border border-gray-200 hover:border-indigo-300 hover:text-indigo-600 rounded-lg transition-colors"
                          >
                            <Users size={13} className="inline mr-1 text-sky-600" />
                            <span>Roster</span>
                          </Link>

                          <Link
                            to={`/manager/events/edit/${e.id}`}
                            className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors"
                            title="Edit Event"
                          >
                            <Edit3 size={14} />
                          </Link>

                          <button
                            onClick={() => confirmDelete(e)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Delete Event"
                          >
                            <Trash2 size={14} />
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
          <div className="bg-white rounded-2xl border border-gray-200 text-center py-16 px-6 shadow-xs">
            <Calendar size={36} className="text-slate-300 mx-auto mb-2" />
            <h3 className="font-bold text-slate-900 text-sm">No Events Match Your Search</h3>
            <p className="text-xs text-slate-500">Try searching with a different keyword.</p>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        <Modal
          isOpen={deleteModalOpen}
          onClose={() => setDeleteModalOpen(false)}
          title="Delete Event"
          footer={
            <>
              <button
                type="button"
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer"
                onClick={() => setDeleteModalOpen(false)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 rounded-lg hover:bg-rose-700 cursor-pointer"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Yes, Delete Event'}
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
                Delete "{eventToDelete?.title}"?
              </p>
              <p className="text-xs text-slate-500 leading-relaxed">
                This will remove the event listing from the catalog. Note that if existing customer bookings depend on this event, the backend will reject the deletion to preserve audit history.
              </p>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
};

export default MyOrganizedEventsPage;

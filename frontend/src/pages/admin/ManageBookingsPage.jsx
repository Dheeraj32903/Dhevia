import React, { useState, useEffect } from 'react';
import adminService from '../../services/adminService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import Modal from '../../components/common/Modal';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import AdminSearchInput from '../../components/admin/AdminSearchInput';
import AdminEmptyState from '../../components/admin/AdminEmptyState';
import {
  Ticket,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Calendar
} from 'lucide-react';

export const ManageBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Cancel/Delete modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [bookingToDelete, setBookingToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getAllBookings();
      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Failed to retrieve bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const confirmDelete = (booking) => {
    setBookingToDelete(booking);
    setDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (!bookingToDelete) return;
    setDeleting(true);
    setError(null);
    try {
      await adminService.deleteBooking(bookingToDelete.bookingId);
      setBookings((prev) =>
        prev.map((b) =>
          b.bookingId === bookingToDelete.bookingId ? { ...b, bookingStatus: 'CANCELLED' } : b
        )
      );
      setDeleteModalOpen(false);
      setBookingToDelete(null);
      setSuccessMsg(`Booking #${bookingToDelete.bookingId} cancelled successfully and seats restored.`);
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err) {
      setError(err.message || 'Failed to cancel booking.');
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

  const filteredBookings = bookings.filter((b) => {
    const matchesSearch =
      b.bookingId?.toString().includes(searchTerm) ||
      b.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.userEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.eventTitle?.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;
    if (statusFilter === 'CONFIRMED') return b.bookingStatus === 'CONFIRMED';
    if (statusFilter === 'CANCELLED') return b.bookingStatus === 'CANCELLED';
    return true;
  });

  return (
    <div>
      {/* Header */}
      <AdminPageHeader
        title="Bookings"
        subtitle="Monitor booking activity across the platform."
        badge={`${bookings.length} Total Bookings`}
      />

      <ErrorAlert message={error} onClose={() => setError(null)} />

      {successMsg && (
        <div className="flex items-center gap-2 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold shadow-xs mb-6">
          <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* ONE Search Field & Status Filters */}
      <div className="bg-white rounded-2xl border border-gray-200/90 p-4 shadow-xs mb-6 flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="w-full md:max-w-md">
          <AdminSearchInput
            placeholder="Search by booking ID, customer or event..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onClear={() => setSearchTerm('')}
          />
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <button
            type="button"
            onClick={() => setStatusFilter('ALL')}
            className={`text-xs font-semibold px-3.5 py-2 rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
              statusFilter === 'ALL'
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs font-bold'
                : 'bg-white text-slate-600 border-gray-200 hover:border-gray-300'
            }`}
          >
            All ({bookings.length})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('CONFIRMED')}
            className={`text-xs font-semibold px-3.5 py-2 rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
              statusFilter === 'CONFIRMED'
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs font-bold'
                : 'bg-white text-slate-600 border-gray-200 hover:border-gray-300'
            }`}
          >
            Confirmed ({bookings.filter((b) => b.bookingStatus === 'CONFIRMED').length})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('CANCELLED')}
            className={`text-xs font-semibold px-3.5 py-2 rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
              statusFilter === 'CANCELLED'
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs font-bold'
                : 'bg-white text-slate-600 border-gray-200 hover:border-gray-300'
            }`}
          >
            Cancelled ({bookings.filter((b) => b.bookingStatus === 'CANCELLED').length})
          </button>
        </div>
      </div>

      {/* Error state with Retry action */}
      {error && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 mb-6 text-center shadow-xs">
          <AlertTriangle size={32} className="mx-auto text-rose-500 mb-2" />
          <h3 className="text-sm font-bold text-rose-900 mb-1">Unable to load bookings</h3>
          <p className="text-xs text-rose-700 max-w-md mx-auto mb-4">{error}</p>
          <button
            type="button"
            onClick={fetchBookings}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-xs"
          >
            Retry Loading Bookings
          </button>
        </div>
      )}

      {/* Main Content Area */}
      {loading ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-gray-200/90 shadow-xs">
          <LoadingSpinner text="Loading bookings..." />
        </div>
      ) : error ? null : filteredBookings.length > 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50/80 text-slate-500 font-semibold border-b border-gray-200">
                  <th className="p-3.5 pl-5">Booking ID</th>
                  <th className="p-3.5">Customer</th>
                  <th className="p-3.5">Event</th>
                  <th className="p-3.5">Tickets</th>
                  <th className="p-3.5">Amount</th>
                  <th className="p-3.5">Booking Date</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredBookings.map((b) => {
                  const bookingDate = b.createdAt
                    ? new Date(b.createdAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric'
                      })
                    : 'N/A';

                  return (
                    <tr key={b.bookingId || b.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-3.5 pl-5 font-mono text-slate-500 font-bold">
                        #{b.bookingId || b.id}
                      </td>
                      <td className="p-3.5">
                        <div className="font-bold text-slate-900">{b.userName || `Customer #${b.userId || ''}`}</div>
                        <div className="text-slate-400 text-[11px]">{b.userEmail}</div>
                      </td>
                      <td className="p-3.5">
                        <div className="font-semibold text-slate-800 max-w-xs truncate">
                          {b.eventTitle || (b.eventId ? `Event #${b.eventId}` : 'Event no longer available')}
                        </div>
                        {b.eventLocation && (
                          <div className="text-slate-400 text-[11px] mt-0.5 truncate max-w-xs">
                            {b.eventLocation}
                          </div>
                        )}
                      </td>
                      <td className="p-3.5 font-bold text-indigo-600">{b.quantity} pass(es)</td>
                      <td className="p-3.5 font-extrabold text-slate-900 whitespace-nowrap">
                        {formatINR(b.totalAmount)}
                      </td>
                      <td className="p-3.5 text-slate-600 whitespace-nowrap">
                        {bookingDate}
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            b.bookingStatus === 'CONFIRMED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {b.bookingStatus}
                        </span>
                      </td>
                      <td className="p-3.5 pr-5 text-right">
                        {b.bookingStatus === 'CONFIRMED' ? (
                          <button
                            type="button"
                            onClick={() => confirmDelete(b)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Cancel Booking & Restore Seats"
                          >
                            <Trash2 size={15} />
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">None</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <AdminEmptyState
          icon={Ticket}
          title="No bookings found."
          description={
            searchTerm
              ? `No booking records match "${searchTerm}".`
              : 'No booking transactions match your current filter.'
          }
        />
      )}

      {/* Cancel Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => !deleting && setDeleteModalOpen(false)}
        title="Cancel Booking?"
        footer={
          <>
            <button
              type="button"
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => setDeleteModalOpen(false)}
              disabled={deleting}
            >
              Back
            </button>
            <button
              type="button"
              className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 rounded-xl hover:bg-rose-700 cursor-pointer shadow-xs transition-colors disabled:opacity-50"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? 'Cancelling...' : 'Cancel Booking'}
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
              Cancel booking #{bookingToDelete?.bookingId}?
            </p>
            <p className="text-xs text-slate-500 leading-relaxed">
              This will update the booking status to <span className="font-semibold text-slate-800">CANCELLED</span> and restore <span className="font-semibold text-slate-800">{bookingToDelete?.quantity} pass(es)</span> back to the event capacity.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ManageBookingsPage;

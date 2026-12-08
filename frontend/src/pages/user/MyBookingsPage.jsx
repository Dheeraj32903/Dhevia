import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import bookingService from '../../services/bookingService';
import BookingCard from '../../components/booking/BookingCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import { Ticket, Calendar, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const MyBookingsPage = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('ALL'); // 'ALL', 'CONFIRMED', 'CANCELLED'

  const currentUserId = user?.id || user?.userId;

  const fetchBookings = async () => {
    if (!currentUserId) {
      setBookings([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await bookingService.getBookingsByUser(currentUserId);
      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Unable to retrieve your bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [currentUserId]);

  const handleStatusChanged = (bookingId, newStatus) => {
    setBookings((prev) =>
      prev.map((b) => (b.bookingId === bookingId ? { ...b, bookingStatus: newStatus } : b))
    );
  };

  const filtered = bookings.filter((b) => {
    if (filter === 'CONFIRMED') return b.bookingStatus === 'CONFIRMED';
    if (filter === 'CANCELLED') return b.bookingStatus === 'CANCELLED';
    return true;
  });

  const totalSpent = bookings
    .filter((b) => b.bookingStatus === 'CONFIRMED')
    .reduce((sum, b) => sum + (b.totalAmount || 0), 0);

  const activeCount = bookings.filter((b) => b.bookingStatus === 'CONFIRMED').length;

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
        <div className="mb-6">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
            MY ACCOUNT
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2 mb-1">
            My Booked Passes
          </h1>
          <p className="text-sm text-slate-500">
            View your upcoming event entry passes, tickets, and seat reservations.
          </p>
        </div>

        <ErrorAlert message={error} onClose={() => setError(null)} />

        {/* Clean Overview Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Active Passes
            </span>
            <div className="text-2xl font-extrabold text-emerald-600">{activeCount}</div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Total Orders
            </span>
            <div className="text-2xl font-extrabold text-slate-900">{bookings.length}</div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Total Spent in ₹
            </span>
            <div className="text-2xl font-extrabold text-indigo-600">{formatINR(totalSpent)}</div>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 mb-6">
          <button
            onClick={() => setFilter('ALL')}
            className={`text-xs font-semibold px-4 py-1.5 rounded-full border transition-all cursor-pointer ${
              filter === 'ALL'
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                : 'bg-white text-slate-600 border-gray-200 hover:border-gray-300'
            }`}
          >
            All Bookings ({bookings.length})
          </button>
          <button
            onClick={() => setFilter('CONFIRMED')}
            className={`text-xs font-semibold px-4 py-1.5 rounded-full border transition-all cursor-pointer ${
              filter === 'CONFIRMED'
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                : 'bg-white text-slate-600 border-gray-200 hover:border-gray-300'
            }`}
          >
            Confirmed ({activeCount})
          </button>
          <button
            onClick={() => setFilter('CANCELLED')}
            className={`text-xs font-semibold px-4 py-1.5 rounded-full border transition-all cursor-pointer ${
              filter === 'CANCELLED'
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                : 'bg-white text-slate-600 border-gray-200 hover:border-gray-300'
            }`}
          >
            Cancelled ({bookings.length - activeCount})
          </button>
        </div>

        {/* Bookings List */}
        {loading ? (
          <LoadingSpinner text="Retrieving your bookings..." />
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((booking) => (
              <BookingCard
                key={booking.bookingId}
                booking={booking}
                onStatusChanged={handleStatusChanged}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 text-center py-16 px-6 shadow-xs">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3 text-slate-400">
              <Ticket size={24} />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1">No Bookings Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mb-5">
              {filter === 'ALL'
                ? 'You have not reserved tickets for any events yet. Explore upcoming summits and concerts.'
                : `You currently have no ${filter.toLowerCase()} tickets.`}
            </p>
            <Link
              to="/events"
              className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-xs"
            >
              <span>Explore Events</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookingsPage;

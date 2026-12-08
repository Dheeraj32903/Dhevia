import React, { useState, useEffect } from 'react';
import { useLocation, useParams, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { CheckCircle2, Calendar, MapPin, Printer, ArrowRight, AlertCircle, Ticket } from 'lucide-react';
import bookingService from '../../services/bookingService';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export const BookingConfirmationPage = () => {
  const location = useLocation();
  const { id } = useParams();
  const { user } = useAuth();

  const [booking, setBooking] = useState(location.state?.booking || null);
  const [loading, setLoading] = useState(!location.state?.booking && Boolean(id));
  const [error, setError] = useState(null);

  useEffect(() => {
    // If booking was passed via route state, verify ownership if user info is present
    if (location.state?.booking) {
      const stateBooking = location.state.booking;
      const currentUid = user?.id || user?.userId;
      const bookingUid = stateBooking.userId || stateBooking.user?.id;
      if (currentUid && bookingUid && Number(bookingUid) !== Number(currentUid)) {
        setError('You are not authorized to view booking receipts belonging to other attendees.');
        setBooking(null);
        return;
      }
      setBooking(stateBooking);
      return;
    }

    // Otherwise, if an ID is present in the URL, fetch it from the backend
    if (id) {
      const fetchBooking = async () => {
        setLoading(true);
        setError(null);
        try {
          const data = await bookingService.getBookingById(id);
          if (!data) throw new Error('Booking could not be found.');

          // Enforce customer ownership
          const currentUid = user?.id || user?.userId;
          const bookingUid = data.userId || data.user?.id;
          if (currentUid && bookingUid && Number(bookingUid) !== Number(currentUid)) {
            throw new Error('You are not authorized to view booking receipts belonging to other attendees.');
          }

          setBooking(data);
        } catch (err) {
          setError(err.message || 'Unable to retrieve booking receipt.');
        } finally {
          setLoading(false);
        }
      };
      fetchBooking();
    }
  }, [id, location.state]);

  const formatINR = (amt) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amt || 0);
  };

  if (loading) {
    return (
      <div className="bg-slate-50 min-h-screen py-16">
        <div className="container mx-auto px-4 max-w-xl text-center">
          <LoadingSpinner text="Retrieving verified booking receipt..." fullScreen />
        </div>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="bg-slate-50 min-h-screen py-16">
        <div className="container mx-auto px-4 max-w-md text-center">
          <div className="w-14 h-14 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
            <AlertCircle size={30} />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Booking Receipt Not Available</h2>
          <p className="text-xs text-slate-500 mb-6 leading-relaxed">
            {error || 'We could not locate this booking receipt. It may have already been recorded under your account.'}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3">
            <Link
              to="/user/my-bookings"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-2xs"
            >
              <Ticket size={15} />
              <span>Go to My Bookings</span>
            </Link>
            <Link
              to="/events"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-gray-300 hover:bg-gray-50 transition-colors"
            >
              <span>Explore Events</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-xl">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3 shadow-xs">
            <CheckCircle2 size={36} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Booking Confirmed!
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Your seat reservation is confirmed and registered with the venue.
          </p>
        </div>

        {/* Clean Ticket Pass Receipt Card */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm mb-6">
          {/* Card Header */}
          <div className="p-6 bg-slate-900 text-white flex justify-between items-center">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block mb-0.5">
                OFFICIAL ENTRY PASS
              </span>
              <h3 className="font-bold text-lg text-white">
                {booking.eventTitle || (booking.eventId ? `Event #${booking.eventId}` : 'Confirmed Reservation')}
              </h3>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase text-slate-400 block">Booking ID</span>
              <span className="font-mono font-bold text-base text-indigo-400">
                #{booking.bookingId || booking.id}
              </span>
            </div>
          </div>

          {/* Card Body Details */}
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block mb-1">Date & Time</span>
                <span className="font-bold text-slate-800">
                  {booking.eventDate || 'Confirmed Schedule'} {booking.eventTime ? `• ${booking.eventTime}` : ''}
                </span>
              </div>

              <div>
                <span className="text-slate-400 block mb-1">Venue</span>
                <span className="font-bold text-slate-800">
                  {booking.eventLocation || 'Venue Confirmed'}
                </span>
              </div>

              <div>
                <span className="text-slate-400 block mb-1">Ticket Holder</span>
                <span className="font-bold text-slate-800">
                  {booking.userName || 'Customer'}
                </span>
              </div>

              <div>
                <span className="text-slate-400 block mb-1">Ticket Quantity</span>
                <span className="font-extrabold text-indigo-600 text-sm">
                  {booking.quantity} Ticket{booking.quantity > 1 ? 's' : ''}
                </span>
              </div>
            </div>

            {/* Total Paid Row */}
            <div className="pt-4 border-t border-dashed border-gray-200 flex justify-between items-center bg-slate-50 p-4 rounded-xl">
              <div>
                <span className="text-[11px] text-slate-400 block font-medium">Total Paid</span>
                <span className="font-extrabold text-slate-900 text-xl text-emerald-700">
                  {formatINR(booking.totalAmount)}
                </span>
              </div>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
                {booking.bookingStatus || 'CONFIRMED'}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold text-slate-700 bg-white border border-gray-300 hover:bg-gray-50 transition-colors shadow-2xs cursor-pointer"
          >
            <Printer size={15} />
            <span>Print Receipt</span>
          </button>

          <Link
            to="/user/my-bookings"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-2xs"
          >
            <span>View My Bookings</span>
            <ArrowRight size={15} />
          </Link>

          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold text-slate-700 hover:text-indigo-600 transition-colors"
          >
            <span>Browse More Events</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmationPage;

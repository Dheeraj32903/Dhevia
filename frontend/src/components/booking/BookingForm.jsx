import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import bookingService from '../../services/bookingService';
import ErrorAlert from '../../components/common/ErrorAlert';
import { Minus, Plus, Ticket, ShieldCheck, AlertCircle, ArrowRight } from 'lucide-react';

export const BookingForm = ({ event, onBookingSuccess }) => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [quantity, setQuantity] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const maxAvailable = event?.availableSeats || 0;
  const maxAllowed = Math.min(maxAvailable, 10);

  const formatINR = (amt) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amt || 0);
  };

  const handleIncrement = () => {
    if (quantity < maxAllowed) {
      setQuantity((prev) => prev + 1);
    }
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      setQuantity((prev) => prev - 1);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/events/${event.id}` } });
      return;
    }

    if (user.role !== 'USER') {
      setError('Organizers and Administrators cannot book tickets directly. Please login with a standard user account.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const payload = {
        userId: user.id || user.userId,
        eventId: event.id,
        quantity: Number(quantity)
      };

      const response = await bookingService.createBooking(payload);
      const bookingId = response?.bookingId || response?.id;
      if (onBookingSuccess) {
        onBookingSuccess(response);
      } else if (bookingId) {
        navigate(`/user/booking-confirmation/${bookingId}`, { state: { booking: response } });
      } else {
        navigate('/user/booking-confirmation', { state: { booking: response } });
      }
    } catch (err) {
      setError(err.message || 'Failed to complete booking. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (maxAvailable <= 0) {
    return (
      <div className="bg-white rounded-2xl border border-rose-200 p-6 text-center shadow-xs">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
          <AlertCircle size={24} />
        </div>
        <h4 className="font-bold text-rose-700 text-base mb-1">House Full</h4>
        <p className="text-xs text-slate-500">
          All tickets for this event have been fully booked. Check back later for cancellations or browse other live events.
        </p>
      </div>
    );
  }

  const subtotal = (event.price || 0) * quantity;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-5 pb-4 border-b border-gray-100">
        <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
          <Ticket size={18} />
        </div>
        <h3 className="font-bold text-slate-900 text-lg">Reserve Tickets</h3>
      </div>

      <ErrorAlert message={error} onClose={() => setError(null)} />

      <form onSubmit={handleSubmit}>
        {/* Quantity selector */}
        <div className="mb-5">
          <div className="flex justify-between items-center text-xs font-semibold text-slate-700 mb-2">
            <span>Ticket Quantity</span>
            <span className="text-slate-400 font-normal">Max {maxAllowed} per order</span>
          </div>

          <div className="flex items-center justify-between bg-slate-50 border border-gray-200 rounded-xl p-1.5">
            <button
              type="button"
              onClick={handleDecrement}
              disabled={quantity <= 1 || isSubmitting}
              className="w-9 h-9 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-slate-700 hover:bg-gray-100 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <Minus size={15} />
            </button>
            <div className="font-extrabold text-slate-900 text-lg">
              {quantity}
            </div>
            <button
              type="button"
              onClick={handleIncrement}
              disabled={quantity >= maxAllowed || isSubmitting}
              className="w-9 h-9 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-slate-700 hover:bg-gray-100 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <Plus size={15} />
            </button>
          </div>
        </div>

        {/* Pricing breakdown */}
        <div className="bg-slate-50/80 rounded-xl border border-gray-100 p-4 mb-6 space-y-2 text-xs">
          <div className="flex justify-between text-slate-600">
            <span>Price per Ticket</span>
            <span className="font-semibold text-slate-800">{formatINR(event.price)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Quantity</span>
            <span className="font-semibold text-slate-800">× {quantity}</span>
          </div>
          <div className="pt-2 border-t border-gray-200 flex justify-between items-center">
            <span className="font-bold text-slate-900 text-sm">Total</span>
            <span className="font-extrabold text-slate-900 text-xl text-indigo-600">
              {formatINR(subtotal)}
            </span>
          </div>
        </div>

        {/* Action Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm py-3 rounded-xl shadow-xs hover:shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          {isSubmitting ? (
            'Processing Reservation...'
          ) : !isAuthenticated ? (
            'Sign In to Book'
          ) : (
            <>
              <span>Confirm & Book</span>
              <ArrowRight size={15} />
            </>
          )}
        </button>

        <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-slate-400 font-medium">
          <ShieldCheck size={14} className="text-emerald-600 shrink-0" />
          <span>Instant e-ticket generation & email dispatch</span>
        </div>
      </form>
    </div>
  );
};

export default BookingForm;

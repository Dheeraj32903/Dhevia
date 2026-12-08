import React, { useState } from 'react';
import { Calendar, MapPin, Ticket, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import Modal from '../common/Modal';
import bookingService from '../../services/bookingService';
import ErrorAlert from '../common/ErrorAlert';

export const BookingCard = ({ booking, onStatusChanged }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [error, setError] = useState(null);

  if (!booking) return null;

  const isCancelled = booking.bookingStatus === 'CANCELLED';

  const formatINR = (amt) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amt || 0);
  };

  const handleCancelConfirm = async () => {
    setIsCancelling(true);
    setError(null);
    try {
      await bookingService.cancelBooking(booking.bookingId);
      setIsModalOpen(false);
      if (onStatusChanged) {
        onStatusChanged(booking.bookingId, 'CANCELLED');
      }
    } catch (err) {
      setError(err.message || 'Failed to cancel booking.');
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <>
      <div
        className={`bg-white rounded-xl border p-5 shadow-xs flex flex-col justify-between transition-all ${
          isCancelled ? 'border-rose-200 bg-rose-50/10' : 'border-gray-200 hover:border-gray-300'
        }`}
      >
        <div>
          {/* Header */}
          <div className="flex justify-between items-start gap-2 mb-3">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                PASS #{booking.bookingId}
              </span>
              <h3 className="font-bold text-slate-900 text-base mt-0.5 line-clamp-1">
                {booking.eventTitle || `Event #${booking.eventId}`}
              </h3>
            </div>
            <span
              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                isCancelled
                  ? 'bg-rose-100 text-rose-700'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {isCancelled ? <XCircle size={12} /> : <CheckCircle size={12} />}
              <span>{booking.bookingStatus}</span>
            </span>
          </div>

          {/* Details */}
          <div className="space-y-1.5 text-xs text-slate-600 my-4">
            {booking.eventDate && (
              <div className="flex items-center gap-2">
                <Calendar size={14} className="text-indigo-600 shrink-0" />
                <span>{booking.eventDate} {booking.eventTime ? `• ${booking.eventTime}` : ''}</span>
              </div>
            )}
            {booking.eventLocation && (
              <div className="flex items-center gap-2">
                <MapPin size={14} className="text-rose-500 shrink-0" />
                <span className="truncate">{booking.eventLocation}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Ticket size={14} className="text-sky-600 shrink-0" />
              <span className="font-medium text-slate-700">
                {booking.quantity} Ticket{booking.quantity > 1 ? 's' : ''} Reserved
              </span>
            </div>
          </div>
        </div>

        {/* Footer: Price in ₹ & Cancel Action */}
        <div className="pt-3 border-t border-gray-100 flex items-center justify-between mt-2">
          <div>
            <span className="text-[11px] text-slate-400 block font-medium">Total Paid</span>
            <span className="font-extrabold text-slate-900 text-base text-emerald-700">
              {formatINR(booking.totalAmount)}
            </span>
          </div>

          {!isCancelled && (
            <button
              onClick={() => setIsModalOpen(true)}
              className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer border border-transparent hover:border-rose-100"
            >
              Cancel Pass
            </button>
          )}
        </div>
      </div>

      {/* Cancellation Confirmation Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Confirm Booking Cancellation"
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setIsModalOpen(false)}
              disabled={isCancelling}
            >
              Keep Booking
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              style={{ color: '#ffffff', backgroundColor: '#DC2626' }}
              onClick={handleCancelConfirm}
              disabled={isCancelling}
            >
              {isCancelling ? 'Cancelling...' : 'Yes, Cancel Pass'}
            </button>
          </>
        }
      >
        <ErrorAlert message={error} onClose={() => setError(null)} />
        <div className="flex gap-3.5 items-start">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <AlertTriangle size={22} />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 mb-1">
              Cancel Pass #{booking.bookingId}?
            </p>
            <p className="text-xs text-slate-500 leading-relaxed">
              Cancelling this booking will release your {booking.quantity} reserved seat{booking.quantity > 1 ? 's' : ''} back into the public event inventory. This action cannot be reversed.
            </p>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default BookingCard;

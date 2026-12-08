import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import bookingService from '../../services/bookingService';
import eventService from '../../services/eventService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import { ArrowLeft, Users, Printer } from 'lucide-react';

export const BookedAttendeesPage = () => {
  const { eventId } = useParams();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [attendees, setAttendees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [eventData, bookingsData] = await Promise.all([
          eventService.getEventById(eventId),
          bookingService.getBookingsByEvent(eventId)
        ]);

        if (!eventData) throw new Error('Event not found.');

        // Enforce organizer ownership
        const currentMgrId = user?.id || user?.userId;
        const eventMgrId = eventData?.eventManager?.id || eventData?.eventManagerId;
        if (eventMgrId && currentMgrId && Number(eventMgrId) !== Number(currentMgrId)) {
          throw new Error('You are not authorized to view attendee rosters for events organized by other managers.');
        }

        setEvent(eventData);
        setAttendees(Array.isArray(bookingsData) ? bookingsData : []);
      } catch (err) {
        setError(err.message || 'Failed to load attendee roster.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [eventId, user]);

  const confirmedBookings = attendees.filter((a) => a.bookingStatus === 'CONFIRMED');
  const totalTicketsSold = confirmedBookings.reduce((sum, a) => sum + (a.quantity || 0), 0);
  const totalRevenue = confirmedBookings.reduce((sum, a) => sum + (a.totalAmount || 0), 0);

  const formatINR = (amt) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amt || 0);
  };

  if (loading) {
    return (
      <div className="bg-slate-50 min-h-screen py-12">
        <div className="container mx-auto px-4">
          <LoadingSpinner text="Retrieving attendee roster..." fullScreen />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="container mx-auto px-4 lg:px-6">
        <Link
          to="/manager/my-events"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-indigo-600 mb-6"
        >
          <ArrowLeft size={15} />
          <span>Back to My Events</span>
        </Link>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
              ATTENDEE ROSTER
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2 mb-1">
              {event?.title || `Event #${eventId}`}
            </h1>
            <p className="text-sm text-slate-500">
              {event?.date} {event?.time ? `• ${event?.time}` : ''} | {event?.location}
            </p>
          </div>

          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg text-xs font-semibold text-slate-700 shadow-2xs transition-colors cursor-pointer"
          >
            <Printer size={15} />
            <span>Print Roster</span>
          </button>
        </div>

        <ErrorAlert message={error} onClose={() => setError(null)} />

        {/* 3 Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Confirmed Attendees
            </span>
            <div className="text-2xl font-extrabold text-slate-900">{confirmedBookings.length}</div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Total Passes Sold
            </span>
            <div className="text-2xl font-extrabold text-sky-600">{totalTicketsSold}</div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Gross Ticket Revenue (INR)
            </span>
            <div className="text-2xl font-extrabold text-emerald-700">{formatINR(totalRevenue)}</div>
          </div>
        </div>

        {/* Attendees Table */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <h3 className="font-bold text-slate-900 text-base">Confirmed Guest List</h3>
          </div>

          {attendees.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-semibold border-b border-gray-200">
                    <th className="p-3.5 pl-5">Booking ID</th>
                    <th className="p-3.5">Attendee Name</th>
                    <th className="p-3.5">Email & Contact</th>
                    <th className="p-3.5">Tickets</th>
                    <th className="p-3.5">Amount (₹)</th>
                    <th className="p-3.5 pr-5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {attendees.map((a) => (
                    <tr key={a.bookingId} className="hover:bg-slate-50/60 transition-colors">
                      <td className="p-3.5 pl-5 font-mono text-slate-400">#{a.bookingId}</td>
                      <td className="p-3.5 font-bold text-slate-900">{a.userName}</td>
                      <td className="p-3.5 text-slate-600">
                        <div>{a.userEmail}</div>
                        {a.userContact && <div className="text-slate-400 text-[11px]">{a.userContact}</div>}
                      </td>
                      <td className="p-3.5 font-extrabold text-indigo-600">{a.quantity}</td>
                      <td className="p-3.5 font-bold text-emerald-700">{formatINR(a.totalAmount)}</td>
                      <td className="p-3.5 pr-5">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            a.bookingStatus === 'CONFIRMED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {a.bookingStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-16 text-center text-slate-500">
              <Users size={36} className="text-slate-300 mx-auto mb-2" />
              <h4 className="font-bold text-slate-900 text-sm mb-1">No Attendees Registered Yet</h4>
              <p className="text-xs text-slate-400">
                When customers book tickets for this event, their records will appear here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookedAttendeesPage;

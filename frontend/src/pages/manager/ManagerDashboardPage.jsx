import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import eventService from '../../services/eventService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import { Calendar, PlusCircle, Users, IndianRupee, Edit3, ArrowRight } from 'lucide-react';

export const ManagerDashboardPage = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const currentManagerId = user?.id || user?.userId;

  useEffect(() => {
    const fetchManagerEvents = async () => {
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
        setError(err.message || 'Failed to load organized events.');
      } finally {
        setLoading(false);
      }
    };
    fetchManagerEvents();
  }, [currentManagerId]);

  const totalOrganizedEvents = events.length;
  const ticketsSold = events.reduce(
    (sum, e) => sum + Math.max(0, (e.totalSeats || 0) - (e.availableSeats || 0)),
    0
  );
  const totalRevenue = events.reduce(
    (sum, e) => sum + (e.price || 0) * Math.max(0, (e.totalSeats || 0) - (e.availableSeats || 0)),
    0
  );
  const remainingCapacity = events.reduce((sum, e) => sum + (e.availableSeats || 0), 0);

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
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
              ORGANIZER PORTAL
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2 mb-1">
              Organizer Dashboard
            </h1>
            <p className="text-sm text-slate-500">
              Welcome back, {user?.name}. Monitor your live listings, seat inventory, and attendee registrations.
            </p>
          </div>

          <Link
            to="/manager/create-event"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs hover:shadow-sm transition-all"
          >
            <PlusCircle size={16} />
            <span>Create Event</span>
          </Link>
        </div>

        <ErrorAlert message={error} onClose={() => setError(null)} />

        {/* 4 Overview Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Total Organized Events
              </span>
              <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Calendar size={18} />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-slate-900">{totalOrganizedEvents}</div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Tickets Sold
              </span>
              <div className="w-9 h-9 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
                <Users size={18} />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-sky-600">{ticketsSold}</div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Revenue
              </span>
              <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <IndianRupee size={18} />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-emerald-700">{formatINR(totalRevenue)}</div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Remaining Capacity
              </span>
              <div className="w-9 h-9 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center">
                <Users size={18} />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-violet-700">{remainingCapacity}</div>
          </div>
        </div>

        {/* Hosted Events Table */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-base">Your Active Events</h3>
            <Link
              to="/manager/my-events"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
            >
              <span>Manage All ({events.length})</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner text="Loading events..." />
          ) : events.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-semibold border-b border-gray-200">
                    <th className="p-3.5 pl-5">ID</th>
                    <th className="p-3.5">Event Title</th>
                    <th className="p-3.5">Date & Venue</th>
                    <th className="p-3.5">Available Seats</th>
                    <th className="p-3.5">Price (₹)</th>
                    <th className="p-3.5 pr-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {events.slice(0, 5).map((e) => (
                    <tr key={e.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="p-3.5 pl-5 font-mono text-slate-400">#{e.id}</td>
                      <td className="p-3.5 font-bold text-slate-900">{e.title}</td>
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
                            to={`/manager/events/${e.id}/attendees`}
                            className="px-2.5 py-1 text-[11px] font-semibold text-slate-700 bg-white border border-gray-200 hover:border-indigo-300 hover:text-indigo-600 rounded-lg transition-colors"
                          >
                            <Users size={13} className="inline mr-1 text-sky-600" />
                            <span>Attendees</span>
                          </Link>

                          <Link
                            to={`/manager/events/edit/${e.id}`}
                            className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors"
                            title="Edit Event"
                          >
                            <Edit3 size={14} />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center text-slate-500">
              <Calendar size={36} className="text-slate-300 mx-auto mb-2" />
              <h4 className="font-bold text-slate-900 text-sm mb-1">No Events Published Yet</h4>
              <p className="text-xs text-slate-400 mb-4">
                Publish your first live event or conference to start selling tickets.
              </p>
              <Link
                to="/manager/create-event"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold"
              >
                <PlusCircle size={14} />
                <span>Publish Event</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ManagerDashboardPage;

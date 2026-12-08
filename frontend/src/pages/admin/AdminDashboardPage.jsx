import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import adminService from '../../services/adminService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import AdminKpiCard from '../../components/admin/AdminKpiCard';
import {
  Users,
  UsersRound,
  CalendarDays,
  IndianRupee,
  ArrowRight,
  Ticket
} from 'lucide-react';

export const AdminDashboardPage = () => {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalOrganizers: 0,
    totalEvents: 0,
    totalBookings: 0,
    confirmedBookings: 0,
    cancelledBookings: 0,
    confirmedRevenue: 0
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsData, recentBookingsData] = await Promise.all([
        adminService.getPlatformStatistics(),
        adminService.getRecentBookings(5)
      ]);
      setStats(statsData || {
        totalCustomers: 0,
        totalOrganizers: 0,
        totalEvents: 0,
        totalBookings: 0,
        confirmedBookings: 0,
        cancelledBookings: 0,
        confirmedRevenue: 0
      });
      setRecentBookings(Array.isArray(recentBookingsData) ? recentBookingsData : []);
    } catch (err) {
      setError(err.message || 'Unable to load dashboard metrics. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const formatINR = (amt) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amt || 0);
  };

  if (loading) {
    return (
      <div className="py-16 text-center">
        <LoadingSpinner text="Retrieving platform metrics..." />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <AdminPageHeader
        title="Dashboard"
        subtitle="Real-time operational summary of accounts, published catalog events, and confirmed ticket transactions."
        badge="Live System Data"
        actions={
          <div className="flex items-center gap-2">
            <Link
              to="/admin/events"
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-colors"
            >
              Manage Events
            </Link>
            <Link
              to="/admin/bookings"
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold border border-gray-200 transition-colors"
            >
              View Orders
            </Link>
          </div>
        }
      />

      <ErrorAlert message={error} onClose={() => setError(null)} />

      {/* 5 Professional KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-8">
        <AdminKpiCard
          icon={Users}
          iconBg="bg-indigo-50"
          iconColor="text-indigo-600"
          label="Total Customers"
          value={stats.totalCustomers}
          supportingText="Registered customer accounts"
          to="/admin/customers"
        />

        <AdminKpiCard
          icon={UsersRound}
          iconBg="bg-sky-50"
          iconColor="text-sky-600"
          label="Total Organizers"
          value={stats.totalOrganizers}
          supportingText="Registered agencies & event hosts"
          to="/admin/managers"
        />

        <AdminKpiCard
          icon={CalendarDays}
          iconBg="bg-purple-50"
          iconColor="text-purple-600"
          label="Total Events"
          value={stats.totalEvents}
          supportingText="Published in public catalog"
          to="/admin/events"
        />

        <AdminKpiCard
          icon={Ticket}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
          label="Total Bookings"
          value={stats.totalBookings}
          supportingText={`${stats.confirmedBookings} confirmed orders`}
          to="/admin/bookings"
        />

        <AdminKpiCard
          icon={IndianRupee}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
          label="Total Revenue"
          value={formatINR(stats.confirmedRevenue)}
          supportingText="From confirmed ticket sales"
          to="/admin/bookings"
        />
      </div>

      {/* Recent Bookings Table (Latest 5 bookings) */}
      <div className="bg-white rounded-2xl border border-gray-200/90 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-sm sm:text-base">
              Recent Bookings
            </h3>
            <p className="text-xs text-slate-500">
              Latest 5 customer reservations across the platform
            </p>
          </div>
          <Link
            to="/admin/bookings"
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 bg-indigo-50/60 hover:bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-100 transition-colors"
          >
            <span>View all</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        {recentBookings.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50/80 text-slate-500 font-semibold border-b border-gray-200">
                  <th className="p-3.5 pl-5">Booking ID</th>
                  <th className="p-3.5">Customer</th>
                  <th className="p-3.5">Event</th>
                  <th className="p-3.5">Quantity</th>
                  <th className="p-3.5">Amount</th>
                  <th className="p-3.5 pr-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentBookings.map((b) => (
                  <tr key={b.bookingId || b.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-3.5 pl-5 font-mono text-slate-500 font-bold">
                      #{b.bookingId || b.id}
                    </td>
                    <td className="p-3.5">
                      <div className="font-bold text-slate-900">{b.userName || `Customer #${b.userId || ''}`}</div>
                      <div className="text-slate-400 text-[11px]">{b.userEmail}</div>
                    </td>
                    <td className="p-3.5 font-medium text-slate-800">
                      {b.eventTitle || (b.eventId ? `Event #${b.eventId}` : 'Event no longer available')}
                    </td>
                    <td className="p-3.5 font-bold text-indigo-600">
                      {b.quantity}
                    </td>
                    <td className="p-3.5 font-extrabold text-slate-900 whitespace-nowrap">
                      {formatINR(b.totalAmount)}
                    </td>
                    <td className="p-3.5 pr-5">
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-slate-400 text-xs">
            <Ticket size={32} className="mx-auto text-slate-300 mb-2" />
            <p>No recent bookings recorded on the platform yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboardPage;

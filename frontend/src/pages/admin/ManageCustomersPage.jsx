import React, { useState, useEffect } from 'react';
import adminService from '../../services/adminService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import Modal from '../../components/common/Modal';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import AdminSearchInput from '../../components/admin/AdminSearchInput';
import AdminEmptyState from '../../components/admin/AdminEmptyState';
import {
  Users,
  CheckCircle2,
  Eye,
  Trash2,
  Ticket,
  AlertTriangle,
  Power,
  Phone,
  Mail,
  MapPin,
  Calendar
} from 'lucide-react';

export const ManageCustomersPage = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Customer Profile Modal
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);

  // Customer Bookings Modal
  const [bookingsModalOpen, setBookingsModalOpen] = useState(false);
  const [customerBookings, setCustomerBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [activeBookingCustomer, setActiveBookingCustomer] = useState(null);

  // Safe Delete / Deactivation Modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState(null);
  const [actionInProgress, setActionInProgress] = useState(false);

  const fetchCustomers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getAllCustomers();
      setCustomers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Failed to fetch customer accounts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleViewDetails = (customer) => {
    setSelectedCustomer(customer);
    setDetailsModalOpen(true);
  };

  const handleViewBookings = async (customer) => {
    setActiveBookingCustomer(customer);
    setBookingsModalOpen(true);
    setLoadingBookings(true);
    try {
      const data = await adminService.getCustomerBookings(customer.id);
      setCustomerBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      setCustomerBookings([]);
    } finally {
      setLoadingBookings(false);
    }
  };

  const handleToggleStatus = async (customer) => {
    const newStatus = customer.status === 'INACTIVE' ? 'ACTIVE' : 'INACTIVE';
    setActionInProgress(true);
    setError(null);
    try {
      await adminService.updateUserStatus(customer.id, newStatus);
      setCustomers((prev) =>
        prev.map((c) => (c.id === customer.id ? { ...c, status: newStatus } : c))
      );
      setActionSuccess(`Customer #${customer.id} status changed to ${newStatus}.`);
      setTimeout(() => setActionSuccess(null), 4000);
    } catch (err) {
      setError(err.message || 'Failed to update customer status.');
    } finally {
      setActionInProgress(false);
    }
  };

  const confirmDelete = (customer) => {
    setCustomerToDelete(customer);
    setDeleteModalOpen(true);
  };

  const handleExecuteDelete = async () => {
    if (!customerToDelete) return;
    setActionInProgress(true);
    setError(null);
    try {
      const resultMessage = await adminService.deleteCustomer(customerToDelete.id);
      await fetchCustomers();
      setDeleteModalOpen(false);
      setCustomerToDelete(null);
      setActionSuccess(
        typeof resultMessage === 'string'
          ? resultMessage
          : 'Customer account updated successfully.'
      );
      setTimeout(() => setActionSuccess(null), 5000);
    } catch (err) {
      setError(err.message || 'Failed to delete customer.');
    } finally {
      setActionInProgress(false);
    }
  };

  const formatINR = (amt) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amt || 0);
  };

  const filteredCustomers = customers.filter((c) => {
    const matchesSearch =
      c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.contact?.includes(searchTerm);
    if (!matchesSearch) return false;
    if (statusFilter === 'ACTIVE') return c.status !== 'INACTIVE';
    if (statusFilter === 'INACTIVE') return c.status === 'INACTIVE';
    return true;
  });

  return (
    <div>
      {/* Header */}
      <AdminPageHeader
        title="Customers"
        subtitle="Manage customer accounts and booking activity."
        badge={`${customers.length} Registered Users`}
      />

      <ErrorAlert message={error} onClose={() => setError(null)} />

      {actionSuccess && (
        <div className="flex items-center gap-2 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold shadow-xs mb-6">
          <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* ONE Search Field & Status Filters */}
      <div className="bg-white rounded-2xl border border-gray-200/90 p-4 shadow-xs mb-6 flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="w-full md:max-w-md">
          <AdminSearchInput
            placeholder="Search customers by name, email, contact..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onClear={() => setSearchTerm('')}
          />
        </div>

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
            All ({customers.length})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('ACTIVE')}
            className={`text-xs font-semibold px-3.5 py-2 rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
              statusFilter === 'ACTIVE'
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs font-bold'
                : 'bg-white text-slate-600 border-gray-200 hover:border-gray-300'
            }`}
          >
            Active ({customers.filter((c) => c.status !== 'INACTIVE').length})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('INACTIVE')}
            className={`text-xs font-semibold px-3.5 py-2 rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
              statusFilter === 'INACTIVE'
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs font-bold'
                : 'bg-white text-slate-600 border-gray-200 hover:border-gray-300'
            }`}
          >
            Inactive ({customers.filter((c) => c.status === 'INACTIVE').length})
          </button>
        </div>
      </div>

      {/* Customer Table */}
      {loading ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-gray-200/90 shadow-xs">
          <LoadingSpinner text="Retrieving customer accounts..." />
        </div>
      ) : filteredCustomers.length > 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50/80 text-slate-500 font-semibold border-b border-gray-200">
                  <th className="p-3.5 pl-5">Customer</th>
                  <th className="p-3.5">Email</th>
                  <th className="p-3.5">Contact</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredCustomers.map((c) => {
                  const isInactive = c.status === 'INACTIVE';
                  return (
                    <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-3.5 pl-5">
                        <div className="font-bold text-slate-900">{c.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">ID: #{c.id}</div>
                      </td>
                      <td className="p-3.5 text-slate-600 font-medium">
                        {c.email}
                      </td>
                      <td className="p-3.5 text-slate-600">
                        {c.contact || 'N/A'}
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            isInactive
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {isInactive ? 'INACTIVE' : 'ACTIVE'}
                        </span>
                      </td>
                      <td className="p-3.5 pr-5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {/* Bookings */}
                          <button
                            type="button"
                            onClick={() => handleViewBookings(c)}
                            className="px-2.5 py-1 text-[11px] font-semibold text-slate-700 bg-white border border-gray-200 hover:border-indigo-300 hover:text-indigo-600 rounded-lg transition-colors cursor-pointer"
                            title="View Booking Passes"
                          >
                            <Ticket size={13} className="inline mr-1 text-indigo-600" />
                            <span>Passes</span>
                          </button>

                          {/* Details */}
                          <button
                            type="button"
                            onClick={() => handleViewDetails(c)}
                            className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                            title="View Details"
                          >
                            <Eye size={15} />
                          </button>

                          {/* Toggle Status */}
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(c)}
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                              isInactive
                                ? 'text-emerald-600 hover:bg-emerald-50'
                                : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                            }`}
                            title={isInactive ? 'Activate Customer' : 'Deactivate Customer'}
                            disabled={actionInProgress}
                          >
                            <Power size={15} />
                          </button>

                          {/* Delete/Deactivate */}
                          <button
                            type="button"
                            onClick={() => confirmDelete(c)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Delete / Deactivate Customer"
                            disabled={actionInProgress}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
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
          icon={Users}
          title="No customers found."
          description={
            searchTerm
              ? `No customer accounts match "${searchTerm}".`
              : 'No customer accounts match the selected status filter.'
          }
        />
      )}

      {/* Customer Details Modal */}
      <Modal
        isOpen={detailsModalOpen}
        onClose={() => setDetailsModalOpen(false)}
        title="Customer Profile Details"
        footer={
          <button
            type="button"
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors"
            onClick={() => setDetailsModalOpen(false)}
          >
            Close
          </button>
        }
      >
        {selectedCustomer && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white font-bold text-base flex items-center justify-center shrink-0">
                {selectedCustomer.name?.charAt(0) || 'U'}
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">{selectedCustomer.name}</h4>
                <p className="text-slate-500 text-[11px] font-mono">User ID: #{selectedCustomer.id}</p>
                <span
                  className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold mt-1 ${
                    selectedCustomer.status === 'INACTIVE'
                      ? 'bg-rose-100 text-rose-700'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {selectedCustomer.status || 'ACTIVE'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 bg-white rounded-xl border border-slate-200">
                <div className="text-slate-400 text-[11px] flex items-center gap-1 mb-1">
                  <Mail size={12} />
                  <span>Email Address</span>
                </div>
                <div className="font-semibold text-slate-800 break-all">{selectedCustomer.email}</div>
              </div>

              <div className="p-3 bg-white rounded-xl border border-slate-200">
                <div className="text-slate-400 text-[11px] flex items-center gap-1 mb-1">
                  <Phone size={12} />
                  <span>Contact Number</span>
                </div>
                <div className="font-semibold text-slate-800">{selectedCustomer.contact || 'Not provided'}</div>
              </div>

              <div className="p-3 bg-white rounded-xl border border-slate-200 sm:col-span-2">
                <div className="text-slate-400 text-[11px] flex items-center gap-1 mb-1">
                  <MapPin size={12} />
                  <span>City / Address</span>
                </div>
                <div className="font-semibold text-slate-800">{selectedCustomer.address || 'Not provided'}</div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Customer Bookings Modal */}
      <Modal
        isOpen={bookingsModalOpen}
        onClose={() => setBookingsModalOpen(false)}
        title={`Bookings for ${activeBookingCustomer?.name || 'Customer'}`}
        footer={
          <button
            type="button"
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors"
            onClick={() => setBookingsModalOpen(false)}
          >
            Close
          </button>
        }
      >
        {loadingBookings ? (
          <div className="py-8 text-center">
            <LoadingSpinner text="Loading ticket history..." />
          </div>
        ) : customerBookings.length > 0 ? (
          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {customerBookings.map((b) => (
              <div
                key={b.bookingId}
                className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-bold text-slate-900">{b.eventTitle || (b.eventId ? `Event #${b.eventId}` : 'Event no longer available')}</div>
                  <div className="text-slate-500 text-[11px] mt-0.5">
                    Booking #{b.bookingId} • {b.quantity} pass(es)
                  </div>
                  {b.eventDate && (
                    <div className="text-slate-400 text-[10px] flex items-center gap-1 mt-0.5">
                      <Calendar size={10} />
                      <span>{b.eventDate} {b.eventTime ? `at ${b.eventTime}` : ''}</span>
                    </div>
                  )}
                  {b.eventLocation && (
                    <div className="text-slate-400 text-[10px] flex items-center gap-1 mt-0.5">
                      <MapPin size={10} />
                      <span>{b.eventLocation}</span>
                    </div>
                  )}
                </div>
                <div className="text-right">
                  <div className="font-extrabold text-slate-900">{formatINR(b.totalAmount)}</div>
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold mt-1 ${
                      b.bookingStatus === 'CONFIRMED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {b.bookingStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center text-slate-400 text-xs">
            No bookings found for this customer.
          </div>
        )}
      </Modal>

      {/* Delete / Deactivate Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => !actionInProgress && setDeleteModalOpen(false)}
        title="Delete customer?"
        footer={
          <>
            <button
              type="button"
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => setDeleteModalOpen(false)}
              disabled={actionInProgress}
            >
              Cancel
            </button>
            <button
              type="button"
              className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 rounded-xl hover:bg-rose-700 cursor-pointer shadow-xs transition-colors disabled:opacity-50"
              onClick={handleExecuteDelete}
              disabled={actionInProgress}
            >
              {actionInProgress ? 'Processing...' : 'Delete Customer'}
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
              Delete account for {customerToDelete?.name}?
            </p>
            <p className="text-xs text-slate-500 leading-relaxed">
              If this user has existing booking records, the backend will safely deactivate their status rather than deleting history to protect audit integrity.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ManageCustomersPage;

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '../components/routing/ProtectedRoute';
import PublicLayout from '../components/layout/PublicLayout';
import AdminLayout from '../components/admin/AdminLayout';

// Public Pages
import HomePage from '../pages/public/HomePage';
import EventsCatalogPage from '../pages/public/EventsCatalogPage';
import EventDetailsPage from '../pages/public/EventDetailsPage';
import LoginPage from '../pages/public/LoginPage';
import RegisterPage from '../pages/public/RegisterPage';
import NotFoundPage from '../pages/public/NotFoundPage';

// Customer Pages
import MyBookingsPage from '../pages/user/MyBookingsPage';
import BookingConfirmationPage from '../pages/user/BookingConfirmationPage';
import UserProfilePage from '../pages/user/UserProfilePage';

// Event Manager Pages
import ManagerDashboardPage from '../pages/manager/ManagerDashboardPage';
import MyOrganizedEventsPage from '../pages/manager/MyOrganizedEventsPage';
import CreateEventPage from '../pages/manager/CreateEventPage';
import EditEventPage from '../pages/manager/EditEventPage';
import BookedAttendeesPage from '../pages/manager/BookedAttendeesPage';
import ManagerProfilePage from '../pages/manager/ManagerProfilePage';

// Admin Pages
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import ManageCustomersPage from '../pages/admin/ManageCustomersPage';
import ManageManagersPage from '../pages/admin/ManageManagersPage';
import ManageEventsPage from '../pages/admin/ManageEventsPage';
import ManageBookingsPage from '../pages/admin/ManageBookingsPage';

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Admin Experience - Distinct SaaS Dashboard layout, NO public navbar/footer */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboardPage />} />
        <Route path="customers" element={<ManageCustomersPage />} />
        <Route path="managers" element={<ManageManagersPage />} />
        <Route path="events" element={<ManageEventsPage />} />
        <Route path="bookings" element={<ManageBookingsPage />} />
      </Route>

      {/* Public & Customer Experience - Uses PublicLayout (Navbar + Footer) */}
      <Route element={<PublicLayout />}>
        {/* Public Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/events" element={<EventsCatalogPage />} />
        <Route path="/events/:id" element={<EventDetailsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Customer Protected Routes */}
        <Route
          path="/user/my-bookings"
          element={
            <ProtectedRoute allowedRoles={['USER']}>
              <MyBookingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/booking-confirmation"
          element={
            <ProtectedRoute allowedRoles={['USER']}>
              <BookingConfirmationPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/booking-confirmation/:id"
          element={
            <ProtectedRoute allowedRoles={['USER']}>
              <BookingConfirmationPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/profile"
          element={
            <ProtectedRoute allowedRoles={['USER']}>
              <UserProfilePage />
            </ProtectedRoute>
          }
        />

        {/* Event Manager Protected Routes */}
        <Route
          path="/manager/dashboard"
          element={
            <ProtectedRoute allowedRoles={['EVENT_MANAGER']}>
              <ManagerDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/manager/my-events"
          element={
            <ProtectedRoute allowedRoles={['EVENT_MANAGER']}>
              <MyOrganizedEventsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/manager/create-event"
          element={
            <ProtectedRoute allowedRoles={['EVENT_MANAGER']}>
              <CreateEventPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/manager/events/edit/:id"
          element={
            <ProtectedRoute allowedRoles={['EVENT_MANAGER']}>
              <EditEventPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/manager/events/:eventId/attendees"
          element={
            <ProtectedRoute allowedRoles={['EVENT_MANAGER']}>
              <BookedAttendeesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/manager/profile"
          element={
            <ProtectedRoute allowedRoles={['EVENT_MANAGER']}>
              <ManagerProfilePage />
            </ProtectedRoute>
          }
        />

        {/* 404 Catch All */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;

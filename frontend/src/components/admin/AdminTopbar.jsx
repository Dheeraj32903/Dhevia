import React, { useState, useRef, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Menu,
  ExternalLink,
  Shield,
  LogOut,
  ChevronDown
} from 'lucide-react';

export const AdminTopbar = ({ onOpenMobile }) => {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getPageTitle = (pathname) => {
    if (pathname.includes('/admin/events')) return 'Events';
    if (pathname.includes('/admin/bookings')) return 'Bookings';
    if (pathname.includes('/admin/customers')) return 'Customers';
    if (pathname.includes('/admin/managers')) return 'Organizers';
    return 'Dashboard';
  };

  const pageTitle = getPageTitle(location.pathname);
  const adminName = user?.name || user?.username || 'Administrator';
  const adminEmail = user?.email || 'admin@dhevia.com';
  const adminInitial = adminName.charAt(0).toUpperCase() || 'A';

  return (
    <header className="h-16 bg-white border-b border-gray-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-2xs">
      {/* Left side: Hamburger button + Current Page Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobile}
          className="lg:hidden p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
          aria-label="Open sidebar menu"
        >
          <Menu size={20} />
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 hidden sm:inline">
            Admin Console /
          </span>
          <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
            {pageTitle}
          </h1>
        </div>
      </div>

      {/* Right side: Notifications + Admin Profile Dropdown */}
      <div className="flex items-center gap-3">
        {/* Public Storefront Link */}
        <Link
          to="/"
          target="_blank"
          className="hidden md:flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-indigo-600 bg-slate-50 hover:bg-indigo-50/60 px-3 py-1.5 rounded-xl border border-gray-200 hover:border-indigo-200 transition-colors"
          title="Open live public event storefront"
        >
          <span>Live Site</span>
          <ExternalLink size={12} />
        </Link>


        {/* Vertical Divider */}
        <div className="h-6 w-px bg-gray-200" />

        {/* Admin Profile Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Admin user menu"
            aria-expanded={dropdownOpen}
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white text-xs font-bold flex items-center justify-center shadow-2xs">
              {adminInitial}
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-xs font-bold text-slate-800 leading-tight">
                {adminName}
              </div>
              <span className="inline-flex items-center gap-0.5 text-[9px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-1.5 py-0.2 rounded border border-indigo-200">
                <Shield size={9} className="mr-0.5" />
                ADMIN
              </span>
            </div>
            <ChevronDown size={14} className="text-slate-400 hidden sm:block ml-0.5" />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-gray-200 shadow-xl py-2 z-50 text-xs">
              <div className="px-4 py-2.5 border-b border-gray-100">
                <div className="font-bold text-slate-900 truncate">{adminName}</div>
                <div className="text-[11px] text-slate-400 truncate">{adminEmail}</div>
                <div className="mt-1">
                  <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100">
                    Administrator
                  </span>
                </div>
              </div>

              <div className="py-1">
                <Link
                  to="/"
                  target="_blank"
                  className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-50 transition-colors"
                  onClick={() => setDropdownOpen(false)}
                >
                  <ExternalLink size={14} className="text-slate-400" />
                  <span>View Public Storefront</span>
                </Link>
              </div>

              <div className="border-t border-gray-100 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-2 px-4 py-2 text-rose-600 hover:bg-rose-50 transition-colors text-left font-semibold cursor-pointer"
                >
                  <LogOut size={14} />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default AdminTopbar;

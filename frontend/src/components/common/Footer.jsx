import React from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';

export const Footer = () => {
  return (
    <footer className="bg-white border-t border-slate-200/80 mt-auto text-slate-500 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 lg:gap-12 mb-12">
          {/* Brand Info */}
          <div className="md:col-span-2">
            <Link to="/" className="inline-block mb-3.5 text-decoration-none group">
              <Logo variant="full" height={38} alt="Dhevia" className="group-hover:opacity-95 transition-opacity" />
            </Link>
            <p className="text-slate-600 text-sm font-medium leading-relaxed mb-3 max-w-sm">
              Discover. Book. Experience.
            </p>
            <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
              Your premier ticket booking platform for exceptional live concerts, summits, festivals, and workshops.
            </p>
          </div>

          {/* Explore */}
          <div>
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-3.5">
              Explore
            </h4>
            <ul className="space-y-2.5">
              <li>
                <Link to="/events" className="text-slate-600 hover:text-indigo-600 transition-colors">
                  Events
                </Link>
              </li>
              <li>
                <Link to="/events" className="text-slate-600 hover:text-indigo-600 transition-colors">
                  Categories
                </Link>
              </li>
              <li>
                <Link to="/user/my-bookings" className="text-slate-600 hover:text-indigo-600 transition-colors">
                  My Bookings
                </Link>
              </li>
            </ul>
          </div>

          {/* Organizers */}
          <div>
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-3.5">
              Organizers
            </h4>
            <ul className="space-y-2.5">
              <li>
                <Link to="/register" className="text-slate-600 hover:text-indigo-600 transition-colors">
                  Host an Event
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-slate-600 hover:text-indigo-600 transition-colors">
                  Organizer Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-3.5">
              Support
            </h4>
            <ul className="space-y-2.5">
              <li>
                <a href="#help" onClick={(e) => e.preventDefault()} className="text-slate-600 hover:text-indigo-600 transition-colors">
                  Help Center
                </a>
              </li>
              <li>
                <a href="#contact" onClick={(e) => e.preventDefault()} className="text-slate-600 hover:text-indigo-600 transition-colors">
                  Contact
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-400 text-xs">
          <p>© 2026 Dhevia. All rights reserved.</p>
          <p className="text-slate-400 text-[11px]">
            Authoritative ticket booking in Indian Rupees (₹).
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

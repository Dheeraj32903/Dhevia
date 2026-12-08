import React from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Logo from '../common/Logo';
import {
  LayoutDashboard,
  CalendarDays,
  Ticket,
  Users,
  UsersRound,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X,
  ExternalLink,
  Shield
} from 'lucide-react';

export const AdminSidebar = ({
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile
}) => {
  const { logout, user } = useAuth();
  const location = useLocation();

  const navItems = [
    {
      group: 'OVERVIEW',
      items: [
        { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard }
      ]
    },
    {
      group: 'MANAGEMENT',
      items: [
        { label: 'Events', path: '/admin/events', icon: CalendarDays },
        { label: 'Bookings', path: '/admin/bookings', icon: Ticket },
        { label: 'Customers', path: '/admin/customers', icon: Users },
        { label: 'Organizers', path: '/admin/managers', icon: UsersRound }
      ]
    }
  ];

  const adminName = user?.name || user?.username || 'Administrator';
  const adminInitial = adminName.charAt(0).toUpperCase() || 'A';

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-40 lg:hidden backdrop-blur-xs transition-opacity"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col bg-white border-r border-gray-200 transition-[width,transform] duration-300 ease-in-out lg:static ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${collapsed ? 'w-20' : 'w-[260px]'}`}
      >
        {/* Header / Brand */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-gray-200 bg-white">
          <Link
            to="/admin/dashboard"
            onClick={onCloseMobile}
            className={`flex items-center gap-2.5 text-decoration-none overflow-hidden ${
              collapsed ? 'justify-center w-full' : ''
            }`}
            title="Dhevia Admin Console"
          >
            {collapsed ? (
              <Logo variant="icon" theme="light" height={28} />
            ) : (
              <>
                <Logo variant="compact" theme="light" height={26} />
                <span className="text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 whitespace-nowrap">
                  Console
                </span>
              </>
            )}
          </Link>

          {/* Mobile close button */}
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-5 space-y-6">
          {navItems.map((section) => (
            <div key={section.group}>
              {!collapsed && (
                <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {section.group}
                </div>
              )}
              {collapsed && (
                <div className="w-6 h-px bg-gray-200 mx-auto my-2" />
              )}
              <nav className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname.startsWith(item.path);

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={onCloseMobile}
                      title={collapsed ? item.label : undefined}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all relative group ${
                        collapsed ? 'justify-center' : ''
                      } ${
                        isActive
                          ? 'bg-blue-600 text-white shadow-xs hover:bg-blue-700'
                          : 'text-slate-600 hover:text-blue-600 hover:bg-blue-50/70'
                      }`}
                    >
                      <Icon
                        size={18}
                        className={`shrink-0 transition-colors ${
                          isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-600'
                        }`}
                      />

                      {!collapsed && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </NavLink>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        {/* Sidebar Footer: Admin Profile & Collapse Button */}
        <div className="p-3 border-t border-gray-200 bg-slate-50/80 space-y-2">
          {/* Collapse Toggle on Desktop */}
          <div className="hidden lg:flex items-center justify-between">
            {!collapsed ? (
              <span className="text-[11px] font-medium text-slate-500 pl-2">
                Collapse Sidebar
              </span>
            ) : null}
            <button
              type="button"
              onClick={onToggleCollapse}
              className={`p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors ${
                collapsed ? 'mx-auto' : ''
              }`}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            </button>
          </div>

          {/* Profile Bar & Logout */}
          <div
            className={`flex items-center gap-2 p-2 rounded-xl bg-white border border-gray-200 shadow-2xs ${
              collapsed ? 'justify-center' : 'justify-between'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-8 h-8 rounded-lg bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-2xs"
                title={`${adminName} (ADMIN)`}
              >
                {adminInitial}
              </div>
              {!collapsed && (
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-800 truncate leading-tight">
                    {adminName}
                  </div>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Shield size={10} className="text-blue-600" />
                    <span className="text-[10px] text-blue-700 font-semibold">ADMIN</span>
                  </div>
                </div>
              )}
            </div>

            {!collapsed && (
              <button
                type="button"
                onClick={() => logout()}
                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                title="Logout from Admin Console"
                aria-label="Logout"
              >
                <LogOut size={16} />
              </button>
            )}
          </div>

          {/* Collapsed logout button */}
          {collapsed && (
            <button
              type="button"
              onClick={() => logout()}
              className="w-full flex items-center justify-center p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
              title="Logout"
              aria-label="Logout"
            >
              <LogOut size={16} />
            </button>
          )}
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;

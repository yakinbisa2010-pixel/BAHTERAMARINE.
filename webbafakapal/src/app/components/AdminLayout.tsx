import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router';
import { store } from '../lib/store';
import {
  Anchor, LayoutDashboard, Users, UserCheck, ClipboardList,
  BarChart3, AlertTriangle, FileText, LogOut, Menu, X, Bell, Home,
} from 'lucide-react';

const NAV = [
  { path: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { path: '/admin/staff', label: 'Data Petugas', icon: UserCheck },
  { path: '/admin/customers', label: 'Data Pelanggan', icon: Users },
  { path: '/admin/transactions', label: 'Transaksi Harian', icon: ClipboardList },
  { path: '/admin/finance', label: 'Laporan Keuangan', icon: BarChart3 },
  { path: '/admin/damaged', label: 'Alat Rusak', icon: AlertTriangle },
  { path: '/admin/invoices', label: 'Invoice', icon: FileText },
];

export default function AdminLayout() {
  const [open, setOpen] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string, exact?: boolean) =>
    exact ? location.pathname === path : location.pathname === path || location.pathname.startsWith(path + '/');

  const handleLogout = () => {
    store.logout();
    navigate('/admin/login');
  };

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      {/* Sidebar */}
      <aside
        className="flex flex-col flex-shrink-0 transition-all duration-300"
        style={{
          width: open ? 240 : 64,
          background: 'linear-gradient(180deg, #0A2547 0%, #0D47A1 100%)',
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-blue-800/50">
          <div className="bg-yellow-400 rounded-lg p-1.5 flex-shrink-0">
            <Anchor className="text-blue-900" size={22} />
          </div>
          {open && (
            <div className="overflow-hidden">
              <p className="text-white font-bold text-sm leading-tight whitespace-nowrap">Bahtera marine</p>
              <p className="text-blue-300 text-xs whitespace-nowrap">Service & Navigation</p>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
          {NAV.map(item => {
            const active = isActive(item.path, item.exact);
            return (
              <Link
                key={item.path}
                to={item.path}
                title={!open ? item.label : undefined}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm ${
                  active
                    ? 'bg-yellow-400 text-blue-900 font-semibold shadow-md'
                    : 'text-blue-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                <item.icon size={20} className="flex-shrink-0" />
                {open && <span className="whitespace-nowrap">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Footer links */}
        <div className="px-2 pb-4 space-y-1 border-t border-blue-800/50 pt-3">
          <Link
            to="/"
            title={!open ? 'Website' : undefined}
            className="flex items-center gap-3 px-3 py-2.5 text-blue-300 hover:bg-white/10 hover:text-white rounded-xl transition text-sm"
          >
            <Home size={20} className="flex-shrink-0" />
            {open && <span>Website</span>}
          </Link>
          <button
            onClick={handleLogout}
            title={!open ? 'Keluar' : undefined}
            className="flex items-center gap-3 w-full px-3 py-2.5 text-blue-300 hover:bg-red-500/20 hover:text-red-300 rounded-xl transition text-sm"
          >
            <LogOut size={20} className="flex-shrink-0" />
            {open && <span>Keluar</span>}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between flex-shrink-0">
          <button onClick={() => setOpen(!open)} className="text-gray-500 hover:text-gray-800 transition p-1 rounded-lg hover:bg-gray-100">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="flex items-center gap-3">
            <button className="relative text-gray-500 hover:text-gray-700 p-1.5 rounded-lg hover:bg-gray-100">
              <Bell size={20} />
              <span className="absolute top-0 right-0 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center leading-none">3</span>
            </button>
            <div className="flex items-center gap-2 pl-2 border-l border-gray-200">
              <div className="w-8 h-8 bg-blue-900 rounded-full flex items-center justify-center text-white text-sm font-bold">A</div>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-gray-800 leading-tight">Administrator</p>
                <p className="text-xs text-gray-400">Super Admin</p>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

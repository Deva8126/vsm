import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  UserPlus, 
  History, 
  LogOut, 
  Settings, 
  Menu, 
  X, 
  ShieldAlert,
  User,
  Power
} from 'lucide-react';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Visitor Entry', path: '/entry', icon: UserPlus },
    { name: 'Visitor Exit', path: '/exit', icon: LogOut },
    { name: 'Visitor History', path: '/history', icon: History },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-white border-r border-slate-800">
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-6 h-16 bg-slate-950 border-b border-slate-800">
          <div className="bg-brand-500 text-white p-2 rounded-lg font-bold text-lg leading-none">
            VMS
          </div>
          <div>
            <h1 className="font-bold text-sm tracking-wide">SECUREGATE</h1>
            <p className="text-[10px] text-slate-400 font-medium">Visitor Manager</p>
          </div>
        </div>

        {/* User Card */}
        <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="bg-slate-800 p-2 rounded-full text-slate-300">
              <User size={18} />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium capitalize">{user?.username || 'User'}</p>
              <div className="flex items-center gap-1 mt-0.5">
                {user?.role === 'admin' ? (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-red-400/10 text-red-400">
                    <ShieldAlert size={10} className="mr-0.5" /> Admin
                  </span>
                ) : (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-brand-400/10 text-brand-400">
                    Receptionist
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  active
                    ? 'bg-brand-600 text-white shadow-lg shadow-brand-900/30'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                <Icon size={18} className={active ? 'text-white' : 'text-slate-400 group-hover:text-white'} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors duration-200"
          >
            <Power size={18} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Top Navbar */}
      <div className="flex flex-col flex-1 overflow-hidden">
        <header className="md:hidden flex items-center justify-between px-6 h-16 bg-slate-900 text-white border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="bg-brand-500 text-white p-1.5 rounded-lg font-bold text-sm">
              VMS
            </div>
            <h1 className="font-bold text-sm tracking-wide">SECUREGATE</h1>
          </div>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="text-slate-300 hover:text-white focus:outline-none"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </header>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden fixed inset-0 z-50 flex">
            {/* Overlay */}
            <div 
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
            />
            {/* Drawer Drawer */}
            <aside className="relative flex flex-col w-64 bg-slate-900 text-white border-r border-slate-800 h-full">
              <div className="flex items-center justify-between px-6 h-16 bg-slate-950 border-b border-slate-800">
                <span className="font-bold text-sm tracking-wide text-slate-300">Navigation</span>
                <button onClick={() => setMobileMenuOpen(false)}>
                  <X size={20} className="text-slate-400" />
                </button>
              </div>

              <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/50">
                <p className="text-xs text-slate-400 font-medium capitalize">{user?.username}</p>
                <p className="text-[10px] text-brand-400 uppercase font-semibold mt-0.5">{user?.role}</p>
              </div>

              <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.path);
                  return (
                    <Link
                      key={item.name}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors duration-200 ${
                        active ? 'bg-brand-600 text-white' : 'text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      <Icon size={18} />
                      {item.name}
                    </Link>
                  );
                })}
              </nav>

              <div className="p-4 border-t border-slate-800">
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors duration-200"
                >
                  <Power size={18} />
                  Sign Out
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto bg-slate-50 focus:outline-none p-6 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

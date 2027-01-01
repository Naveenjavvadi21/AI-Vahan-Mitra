import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { 
  Bell, 
  ShieldCheck, 
  User, 
  PlayCircle, 
  LogOut, 
  ChevronDown, 
  MapPin, 
  Activity, 
  AlertTriangle,
  Layers,
  Menu,
  X,
  TrendingUp,
  Sparkles
} from 'lucide-react';

export const Navbar = ({ onOpenDemo, onToggleSidebar, isSidebarOpen, activeTab, setActiveTab }) => {
  const { user, logout, switchRole } = useAuth();
  const { notifications, unreadCount, markAllRead } = useNotifications();
  const [showNotifs, setShowNotifs] = useState(false);
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'Admin': return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'Government Authority': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'Citizen': return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      default: return 'bg-slate-100 text-slate-800 border-slate-300';
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
      {/* Top Govt Bar */}
      <div className="bg-slate-900 text-slate-300 text-[11px] px-4 py-1 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 font-medium text-slate-200">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Smart City Infrastructure & PWD National Road Safety Initiative
          </span>
          <span className="hidden md:inline text-slate-500">|</span>
          <span className="hidden md:inline text-slate-400">TRL 4 Validated Lab & Edge Edge-Sim</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden sm:inline text-slate-400">YOLOv11 + 3-Axis Sensor Fusion</span>
          <span className="bg-blue-900/60 text-blue-300 px-2 py-0.5 rounded border border-blue-700/50 font-mono text-[10px]">
            GIS / PostGIS Ready
          </span>
        </div>
      </div>

      {/* Main Header */}
      <div className="px-4 lg:px-6 h-16 flex items-center justify-between">
        {/* Left: Brand & Sidebar toggle */}
        <div className="flex items-center gap-3">
          <button 
            onClick={onToggleSidebar}
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden focus:outline-none"
            title="Toggle Menu"
          >
            {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div 
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-gov-800 to-gov-600 flex items-center justify-center text-white shadow-md shadow-gov-800/20 group-hover:scale-105 transition-transform">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19L12 4L20 19H4Z" />
                <path d="M12 12V16" />
                <circle cx="12" cy="18" r="0.5" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-tight text-gov-950 font-sans">
                  AI Vahana Mitra
                </span>
                <span className="text-[10px] uppercase font-bold tracking-widest bg-gov-100 text-gov-800 px-2 py-0.5 rounded-full border border-gov-200">
                  Smart City
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium hidden sm:block">
                Smarter Roads. Faster Repairs. Safer Cities.
              </p>
            </div>
          </div>
        </div>

        {/* Right: Actions & User Menu */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Predictive Maintenance Nav Button */}
          <button
            onClick={() => setActiveTab('predictive_maintenance')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'predictive_maintenance'
                ? 'bg-blue-800 text-white shadow-md ring-2 ring-blue-400'
                : 'bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100 hover:scale-[1.02]'
            }`}
            title="Open Predictive Road Maintenance module"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-500" />
            <span className="hidden md:inline">Predictive Maintenance</span>
            <span className="md:hidden">Predict</span>
          </button>

          {/* Judge Demo Walkthrough Button */}
          <button
            onClick={onOpenDemo}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-gradient-to-r from-amber-500 to-orange-600 text-white text-xs font-semibold shadow-md shadow-orange-500/20 hover:from-amber-600 hover:to-orange-700 transition-all hover:scale-[1.02] active:scale-[0.98]"
            title="Demonstrate 60-Second Full Lifecycle to Judges"
          >
            <PlayCircle className="w-4 h-4 animate-spin-slow" />
            <span className="hidden sm:inline">Judge Demo Walkthrough</span>
            <span className="sm:hidden">Demo</span>
          </button>

          {/* Quick Role Switcher Pill */}
          <div className="relative">
            <button
              onClick={() => setShowRoleMenu(!showRoleMenu)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${getRoleBadgeColor(user?.role)}`}
              title="Click to Switch User Role"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="max-w-[110px] truncate">{user?.role || 'Switch Role'}</span>
              <ChevronDown className="w-3 h-3 opacity-60" />
            </button>

            {showRoleMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Select User Interface Role
                </div>
                <button
                  onClick={() => { switchRole('Admin'); setShowRoleMenu(false); setActiveTab('admin_dashboard'); }}
                  className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-50 ${user?.role === 'Admin' ? 'font-bold text-purple-700 bg-purple-50/60' : 'text-slate-700'}`}
                >
                  <span>Admin (Management Console)</span>
                  {user?.role === 'Admin' && <span className="w-1.5 h-1.5 rounded-full bg-purple-600" />}
                </button>
                <button
                  onClick={() => { switchRole('Government Authority'); setShowRoleMenu(false); setActiveTab('authority_dashboard'); }}
                  className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-50 ${user?.role === 'Government Authority' ? 'font-bold text-blue-700 bg-blue-50/60' : 'text-slate-700'}`}
                >
                  <span>Government Authority (GIS Ops)</span>
                  {user?.role === 'Government Authority' && <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />}
                </button>
                <button
                  onClick={() => { switchRole('Citizen'); setShowRoleMenu(false); setActiveTab('citizen_portal'); }}
                  className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-50 ${user?.role === 'Citizen' ? 'font-bold text-emerald-700 bg-emerald-50/60' : 'text-slate-700'}`}
                >
                  <span>Citizen (Complaint & Track)</span>
                  {user?.role === 'Citizen' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />}
                </button>
              </div>
            )}
          </div>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => { setShowNotifs(!showNotifs); if (!showNotifs) markAllRead(); }}
              className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifs && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-2xl border border-slate-200 py-3 z-50">
                <div className="px-4 pb-2 border-b border-slate-100 flex items-center justify-between">
                  <span className="font-semibold text-sm text-slate-800">System Notifications</span>
                  <span className="text-[11px] text-slate-500">{notifications.length} alerts</span>
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                  {notifications.map((n) => (
                    <div key={n.id} className={`p-3 text-xs hover:bg-slate-50 transition-colors ${!n.is_read ? 'bg-blue-50/40' : ''}`}>
                      <div className="flex items-start gap-2">
                        <span className={`w-2 h-2 rounded-full mt-1 flex-shrink-0 ${n.type === 'Critical' ? 'bg-red-500' : n.type === 'Warning' ? 'bg-amber-500' : 'bg-blue-500'}`} />
                        <div className="flex-1">
                          <p className="font-semibold text-slate-800">{n.title}</p>
                          <p className="text-slate-600 mt-0.5 leading-relaxed">{n.message}</p>
                          <span className="text-[10px] text-slate-400 mt-1 block">{n.time}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User Profile */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-gov-700 text-white text-xs font-bold flex items-center justify-center shadow-sm">
                {user?.name ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2) : 'VM'}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-semibold text-slate-800 leading-tight">{user?.name || 'Authorized Officer'}</p>
                <p className="text-[10px] text-slate-500 truncate max-w-[120px]">{user?.department || 'Infrastructure Cell'}</p>
              </div>
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50">
                <div className="px-4 py-2 border-b border-slate-100">
                  <p className="text-xs font-bold text-slate-800">{user?.name}</p>
                  <p className="text-[11px] text-slate-500">{user?.email}</p>
                  <span className={`mt-1.5 inline-block px-2 py-0.5 rounded text-[10px] font-semibold border ${getRoleBadgeColor(user?.role)}`}>
                    {user?.role}
                  </span>
                </div>
                <button
                  onClick={() => { setActiveTab('login'); setShowUserMenu(false); }}
                  className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Switch Account / Sign In</span>
                </button>
                <button
                  onClick={() => { logout(); setShowUserMenu(false); setActiveTab('login'); }}
                  className="w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log Out Session</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

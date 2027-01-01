import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  MapPin, 
  FileText, 
  Briefcase, 
  Truck, 
  BarChart3, 
  Bell, 
  ShieldAlert, 
  Settings, 
  Users, 
  Building2, 
  Sparkles, 
  Send, 
  Search, 
  HelpCircle, 
  Cpu, 
  Layers,
  ArrowRight,
  Compass,
  CheckCircle2,
  TrendingUp
} from 'lucide-react';

export const Sidebar = ({ activeTab, setActiveTab, isOpen, setIsOpen }) => {
  const { user } = useAuth();
  const role = user?.role || 'Government Authority';

  const getMenuItems = () => {
    if (role === 'Admin') {
      return [
        { id: 'admin_dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
        { id: 'predictive_maintenance', label: 'Predictive Maintenance', icon: TrendingUp, highlight: true },
        { id: 'reports', label: 'Road Damage Reports', icon: FileText, badge: '14' },
        { id: 'live_map', label: 'GIS Live Map', icon: MapPin },
        { id: 'work_orders', label: 'Work Orders', icon: Briefcase },
        { id: 'vehicles', label: 'Vehicles & Devices', icon: Truck, badge: '4 Edge' },
        { id: 'ai_detection', label: 'AI YOLOv11 & Fusion', icon: Cpu },
        { id: 'departments', label: 'Departments', icon: Building2 },
        { id: 'users_mgmt', label: 'User Roles & Access', icon: Users },
        { id: 'analytics', label: 'Analytics & KPIs', icon: BarChart3 },
        { id: 'audit_logs', label: 'Audit Logs', icon: ShieldAlert },
        { id: 'settings', label: 'System & SOR Settings', icon: Settings },
      ];
    } else if (role === 'Citizen') {
      return [
        { id: 'citizen_portal', label: 'Citizen Home', icon: LayoutDashboard },
        { id: 'predictive_maintenance', label: 'Predictive Maintenance', icon: TrendingUp, highlight: true },
        { id: 'citizen_report', label: 'Report Road Hazard', icon: Send },
        { id: 'citizen_track', label: 'Track Complaint', icon: Search },
        { id: 'citizen_my_reports', label: 'My Submissions', icon: FileText },
        { id: 'live_map', label: 'Nearby Issues Map', icon: MapPin },
        { id: 'citizen_safety', label: 'Road Safety & SOS', icon: HelpCircle },
      ];
    } else {
      // Government Authority (Default operational dashboard)
      return [
        { id: 'authority_dashboard', label: 'Authority Dashboard', icon: LayoutDashboard },
        { id: 'predictive_maintenance', label: 'Predictive Maintenance', icon: TrendingUp, highlight: true },
        { id: 'live_map', label: 'GIS Live Map', icon: MapPin },
        { id: 'reports', label: 'Road Damage Reports', icon: FileText, badge: '14' },
        { id: 'work_orders', label: 'Work Orders Pipeline', icon: Briefcase, badge: '3 Active' },
        { id: 'ai_detection', label: 'AI Detection & Fusion', icon: Cpu },
        { id: 'vehicles', label: 'Patrol Fleet & Telemetry', icon: Truck },
        { id: 'citizen_complaints', label: 'Citizen Grievances', icon: Send, badge: '2 New' },
        { id: 'budget', label: 'SOR Budget & Rates', icon: Layers },
        { id: 'analytics', label: 'Performance Analytics', icon: BarChart3 },
      ];
    }
  };

  const menuItems = getMenuItems();

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-slate-900/50 z-30 lg:hidden backdrop-blur-xs"
        />
      )}

      <aside className={`
        fixed top-24 bottom-0 left-0 z-30 w-64 bg-white border-r border-slate-200 
        flex flex-col transition-transform duration-200 ease-in-out
        lg:static lg:top-0 lg:h-[calc(100vh-4rem)]
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Navigation Category */}
        <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
          <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
            {role.toUpperCase()} CONSOLE
          </span>
          <span className="w-2 h-2 rounded-full bg-emerald-500 ring-4 ring-emerald-100" />
        </div>

        {/* Links List */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  if (window.innerWidth < 1024) setIsOpen(false);
                }}
                className={`
                  w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all
                  ${isActive 
                    ? 'bg-gov-900 text-white shadow-sm font-semibold' 
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}
                  ${item.highlight && !isActive ? 'border border-blue-200 bg-blue-50/50 text-blue-700' : ''}
                `}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-white' : item.highlight ? 'text-blue-600' : 'text-slate-500'}`} />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge && (
                  <span className={`
                    text-[10px] px-1.5 py-0.5 rounded-full font-bold
                    ${isActive ? 'bg-gov-800 text-gov-100' : 'bg-slate-200 text-slate-700'}
                  `}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Hardware & Project Box */}
        <div className="p-3 border-t border-slate-200 bg-slate-50 space-y-2">
          {/* Public Landing Link */}
          <button
            onClick={() => setActiveTab('home')}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <span className="flex items-center gap-2">
              <Compass className="w-3.5 h-3.5 text-gov-600" />
              Public Portal & About
            </span>
            <ArrowRight className="w-3 h-3 text-slate-400" />
          </button>

          {/* Hardware Status Card */}
          <div className="p-2.5 rounded-lg bg-gov-950 text-white text-[11px]">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-blue-400" />
                Edge Fleet Health
              </span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.2 rounded font-mono">
                ONLINE
              </span>
            </div>
            <p className="text-[10px] text-slate-400 leading-tight">
              Raspberry Pi 4 + IMX477 + MPU6050 Accelerometer
            </p>
            <div className="mt-2 flex items-center justify-between text-[10px] text-slate-300 font-mono pt-1.5 border-t border-slate-800">
              <span>Sync Buffer: 0 KB</span>
              <span>4G LTE: 32ms</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

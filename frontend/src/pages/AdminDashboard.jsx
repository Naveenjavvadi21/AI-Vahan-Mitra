import React, { useState } from 'react';
import { 
  Users, 
  Building2, 
  Truck, 
  FileText, 
  Briefcase, 
  BarChart3, 
  ShieldAlert, 
  Settings, 
  Plus, 
  CheckCircle2, 
  AlertTriangle, 
  DollarSign, 
  Cpu, 
  Layers, 
  Eye,
  ArrowRight,
  Filter,
  Check,
  X
} from 'lucide-react';

export const AdminDashboard = ({ 
  damages = [], 
  vehicles = [], 
  workOrders = [], 
  onSelectDamage, 
  onNavigate 
}) => {
  const [activeSubTab, setActiveSubTab] = useState('overview');

  // Stats calculation
  const totalReports = damages.length;
  const verifiedDamages = damages.filter(d => d.status !== 'Pending Verification').length;
  const criticalDamages = damages.filter(d => d.severity === 'Critical').length;
  const pendingRepairs = workOrders.filter(w => w.status !== 'Verified & Closed' && w.status !== 'Completed').length;
  const completedRepairs = workOrders.filter(w => w.status === 'Verified & Closed' || w.status === 'Completed').length;
  const activeVehicles = vehicles.filter(v => v.status === 'ONLINE').length;
  const totalCost = damages.reduce((sum, d) => sum + (d.estimated_repair_cost || 0), 0);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-purple-950 via-slate-900 to-gov-950 text-white shadow-md">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-400 animate-pulse" />
            <span className="text-xs font-mono font-bold text-purple-300 uppercase tracking-wider">
              CENTRAL ADMINISTRATION & SYSTEM CONFIGURATION
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            Administrator Management Console
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">
            Full system governance: Fleets, IoT Edge Nodes, SOR Catalogs, Departments & Multi-Role Access Control
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('vehicles')}
            className="px-4 py-2 rounded-xl bg-purple-700 hover:bg-purple-600 text-white text-xs font-bold shadow-md transition-colors flex items-center gap-1.5"
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Manage IoT Fleet</span>
          </button>
          <button
            onClick={() => onNavigate('audit_logs')}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-xs border border-white/20 transition-colors"
          >
            Audit Logs
          </button>
        </div>
      </div>

      {/* 7 Required Admin Dashboard Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {/* Total Reports */}
        <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Reports</span>
          <span className="text-xl font-black text-slate-900 font-mono mt-1 block">{totalReports}</span>
          <span className="text-[10px] text-slate-500 font-medium">All Hazards</span>
        </div>

        {/* Verified Damages */}
        <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 shadow-xs">
          <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block">Verified</span>
          <span className="text-xl font-black text-blue-700 font-mono mt-1 block">{verifiedDamages}</span>
          <span className="text-[10px] text-blue-600 font-medium">Sensor Correlated</span>
        </div>

        {/* Critical Damages */}
        <div className="p-3.5 rounded-xl bg-red-50/70 border border-red-200 shadow-xs">
          <span className="text-[10px] font-bold text-red-600 uppercase tracking-wider block">Critical</span>
          <span className="text-xl font-black text-red-700 font-mono mt-1 block">{criticalDamages}</span>
          <span className="text-[10px] text-red-600 font-medium">High Risk</span>
        </div>

        {/* Pending Repairs */}
        <div className="p-3.5 rounded-xl bg-orange-50/70 border border-orange-200 shadow-xs">
          <span className="text-[10px] font-bold text-orange-600 uppercase tracking-wider block">Pending</span>
          <span className="text-xl font-black text-orange-700 font-mono mt-1 block">{pendingRepairs}</span>
          <span className="text-[10px] text-orange-600 font-medium">In Progress</span>
        </div>

        {/* Completed Repairs */}
        <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 shadow-xs">
          <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">Completed</span>
          <span className="text-xl font-black text-emerald-800 font-mono mt-1 block">{completedRepairs}</span>
          <span className="text-[10px] text-emerald-700 font-medium">AI Certified</span>
        </div>

        {/* Active Vehicles */}
        <div className="p-3.5 rounded-xl bg-purple-50/70 border border-purple-200 shadow-xs">
          <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider block">Active Fleet</span>
          <span className="text-xl font-black text-purple-800 font-mono mt-1 block">{activeVehicles} / {vehicles.length}</span>
          <span className="text-[10px] text-purple-700 font-medium">Edge Nodes</span>
        </div>

        {/* Estimated Repair Cost */}
        <div className="p-3.5 rounded-xl bg-slate-900 text-white shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Est. Cost</span>
          <span className="text-lg font-black text-emerald-400 font-mono mt-1 block">
            ₹{(totalCost / 1000).toFixed(1)}k
          </span>
          <span className="text-[10px] text-slate-400 font-mono">PWD SOR</span>
        </div>
      </div>

      {/* 6 Required Admin Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Section 1 & 2: Road Damage Overview & Recent Reports */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-sm text-slate-900">
                1 & 2. Road Damage Overview & Recent Reports
              </h3>
              <p className="text-xs text-slate-500">
                Continuous edge detections streamed from patrol vehicles & citizen submissions
              </p>
            </div>

            <button
              onClick={() => onNavigate('reports')}
              className="text-xs text-gov-800 hover:text-gov-900 font-bold flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-semibold bg-slate-50">
                  <th className="py-2.5 px-3">Report ID</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Location</th>
                  <th className="py-2.5 px-3">Severity</th>
                  <th className="py-2.5 px-3">Detected By</th>
                  <th className="py-2.5 px-3">Cost Est.</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {damages.slice(0, 5).map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{d.id}</td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800">{d.damage_type}</td>
                    <td className="py-2.5 px-3 text-slate-600 max-w-[180px] truncate">{d.location_name}</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        d.severity === 'Critical' ? 'bg-red-100 text-red-800' : 'bg-orange-100 text-orange-800'
                      }`}>
                        {d.severity}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">{d.vehicle_id || 'Citizen App'}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-gov-800">
                      ₹{d.estimated_repair_cost?.toLocaleString() || '3,450'}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        onClick={() => onSelectDamage(d)}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors inline-flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Assess</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 3: Critical Road Locations */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
          <div className="pb-3 border-b border-slate-100">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-red-600" />
              3. Critical Road Locations
            </h3>
            <p className="text-xs text-slate-500">
              Immediate hazard intervention hotspots
            </p>
          </div>

          <div className="space-y-3">
            {damages.filter(d => d.severity === 'Critical').slice(0, 4).map((d) => (
              <div key={d.id} className="p-3 rounded-xl bg-red-50/60 border border-red-200 text-xs">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono font-bold text-red-900">{d.id}</span>
                  <span className="px-2 py-0.5 rounded bg-red-200 text-red-900 text-[10px] font-bold">
                    Risk {d.risk_score}/100
                  </span>
                </div>
                <p className="font-bold text-slate-800">{d.damage_type} at {d.location_name}</p>
                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-600 font-mono">
                  <span>Impact: {d.accelerometer_gforce || 3.4}G</span>
                  <span className="font-bold text-gov-800">₹{d.estimated_repair_cost?.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sections 4, 5, 6: Vehicle Monitoring, Repair Status, Cost Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Section 4: Vehicle Monitoring */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-gov-700" />
              4. Edge Vehicle Monitoring
            </h3>
            <span className="text-xs text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">
              4/4 Online
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            {vehicles.slice(0, 3).map((v) => (
              <div key={v.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{v.vehicle_number}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    {v.status}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5 truncate">{v.vehicle_type}</p>
                <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                  <span>GPS: LOCKED</span>
                  <span>Pi4 Device: {v.device_id}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 5: Repair Status */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
              <Briefcase className="w-4 h-4 text-gov-700" />
              5. Work Order Lifecycle Status
            </h3>
            <span className="text-xs text-slate-500 font-mono">
              {workOrders.length} Orders
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            {workOrders.slice(0, 3).map((wo) => (
              <div key={wo.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 font-mono">{wo.id}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    wo.status === 'Verified & Closed' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {wo.status}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mt-0.5 truncate">{wo.title}</p>
                <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500">
                  <span>Crew: {wo.assigned_team}</span>
                  <span className="font-bold text-gov-800 font-mono">₹{wo.estimated_budget}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 6: Cost Summary */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
          <div className="pb-3 border-b border-slate-100">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
              <DollarSign className="w-4 h-4 text-emerald-600" />
              6. Government SOR Cost Summary
            </h3>
            <p className="text-xs text-slate-500">
              Approved PWD / CPWD Schedule of Rates
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 text-white font-mono space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Total Estimated Repairs:</span>
              <span className="font-bold text-emerald-400">₹{totalCost.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Avg Cost per Pothole:</span>
              <span className="font-bold text-white">₹3,840</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Clustering Savings:</span>
              <span className="font-bold text-amber-400">₹14,200 (66.7%)</span>
            </div>
          </div>

          <div className="text-[11px] text-slate-500 leading-relaxed">
            Automatic Schedule of Rates computation prevents contractor over-billing and ensures transparent municipal expenditure.
          </div>
        </div>
      </div>
    </div>
  );
};

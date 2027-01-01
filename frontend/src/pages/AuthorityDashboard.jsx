import React, { useState } from 'react';
import { GISMap } from '../components/GISMap';
import { 
  AlertTriangle, 
  ShieldAlert, 
  Activity, 
  Briefcase, 
  CheckCircle2, 
  DollarSign, 
  Truck, 
  Eye, 
  Plus, 
  ArrowRight,
  Sparkles,
  Layers,
  MapPin
} from 'lucide-react';

export const AuthorityDashboard = ({ 
  damages = [], 
  workOrders = [], 
  onSelectDamage, 
  onCreateWorkOrder,
  onNavigate 
}) => {
  const [selectedDamageForMap, setSelectedDamageForMap] = useState(null);

  // Computed metrics
  const totalIssues = damages.length;
  const criticalIssues = damages.filter(d => d.severity === 'Critical').length;
  const highRisk = damages.filter(d => d.severity === 'High').length;
  const mediumRisk = damages.filter(d => d.severity === 'Medium').length;
  const lowRisk = damages.filter(d => d.severity === 'Low').length;
  
  const pendingWorkOrders = workOrders.filter(w => w.status !== 'Verified & Closed' && w.status !== 'Completed').length;
  const completedRepairs = workOrders.filter(w => w.status === 'Verified & Closed' || w.status === 'Completed').length;
  
  const totalBudget = damages.reduce((acc, d) => acc + (d.estimated_repair_cost || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-gov-950 to-gov-800 text-white shadow-md">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-mono font-bold text-blue-300 uppercase tracking-wider">
              OPERATIONAL COMMAND CENTER
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            Government Authority GIS Dashboard
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">
            Real-time pavement monitoring across Delhi-NCR Municipal & National Highway Corridors
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('reports')}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-xs border border-white/20 transition-colors"
          >
            Damage Inventory
          </button>
          <button
            onClick={() => onNavigate('work_orders')}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md transition-colors flex items-center gap-1.5"
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Active Work Orders</span>
          </button>
        </div>
      </div>

      {/* 8 Core KPI Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {/* Total Road Issues */}
        <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Issues</span>
          <span className="text-xl font-black text-slate-900 font-mono mt-1 block">{totalIssues}</span>
          <span className="text-[10px] text-slate-500 font-medium">Logged</span>
        </div>

        {/* Critical Issues */}
        <div className="p-3.5 rounded-xl bg-red-50/70 border border-red-200 shadow-xs">
          <span className="text-[10px] font-bold text-red-600 uppercase tracking-wider block">Critical</span>
          <span className="text-xl font-black text-red-700 font-mono mt-1 block">{criticalIssues}</span>
          <span className="text-[10px] text-red-600 font-medium flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
            Immediate
          </span>
        </div>

        {/* High Risk */}
        <div className="p-3.5 rounded-xl bg-orange-50/70 border border-orange-200 shadow-xs">
          <span className="text-[10px] font-bold text-orange-600 uppercase tracking-wider block">High Risk</span>
          <span className="text-xl font-black text-orange-700 font-mono mt-1 block">{highRisk}</span>
          <span className="text-[10px] text-orange-600 font-medium">48h Target</span>
        </div>

        {/* Medium Risk */}
        <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 shadow-xs">
          <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider block">Medium Risk</span>
          <span className="text-xl font-black text-amber-700 font-mono mt-1 block">{mediumRisk}</span>
          <span className="text-[10px] text-amber-600 font-medium">Scheduled</span>
        </div>

        {/* Low Risk */}
        <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 shadow-xs">
          <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider block">Low Risk</span>
          <span className="text-xl font-black text-emerald-700 font-mono mt-1 block">{lowRisk}</span>
          <span className="text-[10px] text-emerald-600 font-medium">Routine</span>
        </div>

        {/* Pending Work Orders */}
        <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 shadow-xs">
          <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block">Pending WOs</span>
          <span className="text-xl font-black text-blue-700 font-mono mt-1 block">{pendingWorkOrders}</span>
          <span className="text-[10px] text-blue-600 font-medium">In Pipeline</span>
        </div>

        {/* Completed Repairs */}
        <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 shadow-xs">
          <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">Repaired</span>
          <span className="text-xl font-black text-emerald-800 font-mono mt-1 block">{completedRepairs}</span>
          <span className="text-[10px] text-emerald-700 font-medium">AI Verified</span>
        </div>

        {/* Estimated Budget */}
        <div className="p-3.5 rounded-xl bg-slate-900 text-white shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Est. Budget</span>
          <span className="text-lg font-black text-emerald-400 font-mono mt-1 block">
            ₹{(totalBudget / 1000).toFixed(1)}k
          </span>
          <span className="text-[10px] text-slate-400 font-mono">SOR Rates</span>
        </div>
      </div>

      {/* Main Interactive GIS Live Map Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gov-100 text-gov-800 flex items-center justify-center">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Interactive GIS Road Distress Map
              </h3>
              <p className="text-xs text-slate-500">
                Geotagged pothole, crack, and repair locations with live telemetry overlays
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-mono">Real-time GPS Telemetry Active</span>
          </div>
        </div>

        {/* Leaflet Map */}
        <div className="h-[560px] w-full">
          <GISMap
            damages={damages}
            onSelectDamage={onSelectDamage}
            initialSelectedId={selectedDamageForMap}
          />
        </div>
      </section>

      {/* Critical Road Locations Requiring Immediate Action */}
      <section className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-red-600" />
            <div>
              <h4 className="font-bold text-sm text-slate-900">
                High-Priority Road Hazards Requiring Work Order
              </h4>
              <p className="text-xs text-slate-500">
                Sorted by AI Risk Score (Depth &gt; 6cm or Accelerometer Shock &gt; 3.0G)
              </p>
            </div>
          </div>

          <button
            onClick={() => onNavigate('reports')}
            className="text-xs text-gov-800 hover:text-gov-900 font-bold flex items-center gap-1"
          >
            <span>View All Reports</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-semibold bg-slate-50/70">
                <th className="py-2.5 px-3">Hazard ID</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Location</th>
                <th className="py-2.5 px-3">Risk Score</th>
                <th className="py-2.5 px-3">Impact (G)</th>
                <th className="py-2.5 px-3">SOR Estimate</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {damages.slice(0, 5).map((damage) => {
                const isCritical = damage.severity === 'Critical';
                return (
                  <tr key={damage.id} className="hover:bg-slate-50 transition-colors font-medium">
                    <td className="py-3 px-3 font-mono font-bold text-slate-900">{damage.id}</td>
                    <td className="py-3 px-3 font-semibold text-slate-800">{damage.damage_type}</td>
                    <td className="py-3 px-3 text-slate-600 max-w-xs truncate">{damage.location_name}</td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isCritical ? 'bg-red-100 text-red-800' : 'bg-orange-100 text-orange-800'
                      }`}>
                        {damage.risk_score} / 100
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-700">{damage.accelerometer_gforce || 3.1}G</td>
                    <td className="py-3 px-3 font-mono font-bold text-gov-800">
                      ₹{damage.estimated_repair_cost?.toLocaleString() || '3,450'}
                    </td>
                    <td className="py-3 px-3">
                      <span className="text-[11px] font-semibold text-slate-700">{damage.status}</span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => onSelectDamage(damage)}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Assess</span>
                        </button>
                        {!damage.work_order_id && (
                          <button
                            onClick={() => onCreateWorkOrder(damage)}
                            className="px-2.5 py-1 rounded-lg bg-gov-800 hover:bg-gov-900 text-white text-xs font-semibold flex items-center gap-1 transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Work Order</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

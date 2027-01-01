import React, { useState } from 'react';
import { 
  Briefcase, 
  CheckCircle2, 
  Clock, 
  Calendar, 
  Building2, 
  Users, 
  Sparkles, 
  DollarSign, 
  ArrowRight,
  Filter,
  Plus,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';

export const WorkOrdersPage = ({ workOrders = [], onVerifyRepair, onUpdateStatus }) => {
  const [filterStatus, setFilterStatus] = useState('All');

  const filteredOrders = workOrders.filter(w => {
    if (filterStatus === 'All') return true;
    return w.status === filterStatus;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Verified & Closed':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Completed':
        return 'bg-teal-100 text-teal-800 border-teal-200';
      case 'In Progress':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Assigned':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-amber-100 text-amber-800 border-amber-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-lg bg-gov-100 text-gov-800">
              <Briefcase className="w-4 h-4" />
            </span>
            <span className="text-xs font-mono font-bold text-gov-800 uppercase tracking-wider">
              MAINTENANCE DISPATCH & EXECUTION
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Government Road Work Orders
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Transparent lifecycle tracking from damage prioritization to contractor execution & AI quality certification
          </p>
        </div>
      </div>

      {/* 8-Stage Official Workflow Stepper Banner */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Standard Operating Procedure (SOP) Repair Lifecycle
          </span>
          <span className="text-[11px] text-slate-500 font-mono">
            Compliant with Smart City Mission & PWD Guidelines
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 text-center text-xs">
          {[
            "1. Detected",
            "2. Verified",
            "3. Prioritized",
            "4. Work Order",
            "5. Team Assigned",
            "6. Repair Started",
            "7. Completed",
            "8. AI Closed"
          ].map((step, idx) => (
            <div key={idx} className="p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-700">
              <span className="font-bold text-[11px] block">{step}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Filters Bar */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-700">Filter Status:</span>
          {['All', 'Assigned', 'In Progress', 'Completed', 'Verified & Closed'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                filterStatus === st ? 'bg-gov-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <span className="text-slate-500 font-mono">
          {filteredOrders.length} work orders
        </span>
      </div>

      {/* Work Orders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredOrders.map((wo) => {
          const isClosed = wo.status === 'Verified & Closed';
          const isCritical = wo.priority === 'Critical';

          return (
            <div key={wo.id} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4">
              {/* Card Header */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono font-bold text-xs text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                    {wo.id}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(wo.status)}`}>
                    {wo.status}
                  </span>
                </div>

                <h4 className="font-bold text-sm text-slate-900 line-clamp-1 mb-1">
                  {wo.title}
                </h4>
                <p className="text-xs text-slate-500 line-clamp-2">
                  {wo.location}
                </p>
              </div>

              {/* Details List */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1.5 font-medium">
                <div className="flex justify-between">
                  <span className="text-slate-500">Damage Type</span>
                  <span className="font-bold text-slate-800">{wo.damage_type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Priority</span>
                  <span className={`font-bold ${isCritical ? 'text-red-600' : 'text-orange-600'}`}>
                    {wo.priority}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Assigned Team</span>
                  <span className="text-slate-800 truncate max-w-[160px]">{wo.assigned_team}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Estimated Cost</span>
                  <span className="font-mono font-bold text-gov-800">₹{wo.estimated_budget?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Target Date</span>
                  <span className="font-mono text-slate-700">{wo.expected_completion}</span>
                </div>
              </div>

              {/* AI Verification Score if available */}
              {wo.ai_verification_score && (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs flex items-center justify-between text-emerald-800 font-mono">
                  <span className="flex items-center gap-1 font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    AI Verification:
                  </span>
                  <span className="font-black">{(wo.ai_verification_score * 100).toFixed(1)}%</span>
                </div>
              )}

              {/* Action Button */}
              <div>
                {!isClosed ? (
                  <button
                    onClick={() => onVerifyRepair && onVerifyRepair(wo)}
                    className="w-full py-2.5 rounded-xl bg-gov-800 hover:bg-gov-900 text-white text-xs font-bold shadow-sm transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Run AI Repair Verification</span>
                  </button>
                ) : (
                  <div className="py-2 text-center text-xs font-bold text-emerald-700 bg-emerald-50 rounded-xl border border-emerald-200">
                    ✓ Closed & Verified by AI
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

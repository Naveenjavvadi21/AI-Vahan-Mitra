import React, { useState } from 'react';
import { 
  ShieldAlert, 
  Search, 
  Filter, 
  Download, 
  Clock, 
  CheckCircle2, 
  User, 
  Server,
  Lock
} from 'lucide-react';

export const AuditLogsPage = ({ auditLogs = [] }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [moduleFilter, setModuleFilter] = useState('All');

  const filteredLogs = auditLogs.filter(log => {
    const matchSearch = log.user?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        log.action?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        log.module?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        log.details?.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (!matchSearch) return false;
    if (moduleFilter !== 'All' && log.module !== moduleFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-lg bg-gov-100 text-gov-800">
              <Lock className="w-4 h-4" />
            </span>
            <span className="text-xs font-mono font-bold text-gov-800 uppercase tracking-wider">
              SECURITY, AUDIT & COMPLIANCE
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            System Operations & Security Audit Trail
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Cryptographically sealed, immutable record of all system decisions, work orders, user sessions, and AI verifications
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 min-w-[240px]">
          <input
            type="text"
            placeholder="Search User, Action, Module, or IP Address..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-gov-600 bg-slate-50"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </div>

        <select
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value)}
          className="p-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 font-medium focus:outline-none"
        >
          <option value="All">All Modules</option>
          <option value="Authentication">Authentication</option>
          <option value="Damage Reports">Damage Reports</option>
          <option value="Work Orders">Work Orders</option>
          <option value="Detection Engine">Detection Engine</option>
          <option value="Repair Verifier">Repair Verifier</option>
          <option value="Citizen Grievance">Citizen Grievance</option>
          <option value="Fleet Management">Fleet Management</option>
        </select>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-bold bg-slate-50 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">Log ID</th>
                <th className="py-3 px-4">Date & Time</th>
                <th className="py-3 px-4">User / Actor</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Module</th>
                <th className="py-3 px-4">IP Address</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-slate-900">{log.id}</td>
                  <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">{log.timestamp}</td>
                  <td className="py-3 px-4 font-semibold text-slate-800">{log.user}</td>
                  <td className="py-3 px-4 text-slate-900 font-bold">{log.action}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-mono">
                      {log.module}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-500 text-[11px]">{log.ip_address}</td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{log.status}</span>
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-600 max-w-xs truncate">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { 
  FileText, 
  Search, 
  Filter, 
  Download, 
  Eye, 
  Plus, 
  AlertTriangle, 
  ShieldCheck, 
  ArrowUpDown,
  Briefcase,
  Layers,
  MapPin
} from 'lucide-react';

export const RoadReportsPage = ({ 
  damages = [], 
  onSelectDamage, 
  onCreateWorkOrder,
  onOpenNewReportModal 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [filterSeverity, setFilterSeverity] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  const filteredDamages = damages.filter(d => {
    const matchSearch = d.id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        d.location_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        d.damage_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        d.vehicle_id?.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (!matchSearch) return false;
    if (filterType !== 'All' && d.damage_type !== filterType) return false;
    if (filterSeverity !== 'All' && d.severity !== filterSeverity) return false;
    if (filterStatus !== 'All' && d.status !== filterStatus) return false;
    return true;
  });

  const exportCSV = () => {
    const headers = ["Report ID,Damage Type,Location,Severity,Risk Score,Detected By,Vehicle,Date,Verification,Repair Status,Estimated Cost"];
    const rows = filteredDamages.map(d => 
      `"${d.id}","${d.damage_type}","${d.location_name}","${d.severity}",${d.risk_score},"${d.detected_by}","${d.vehicle_id}","${d.detected_at}","${d.sensor_fusion_status}","${d.status}",${d.estimated_repair_cost}`
    );
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `road_damages_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-lg bg-gov-100 text-gov-800">
              <FileText className="w-4 h-4" />
            </span>
            <span className="text-xs font-mono font-bold text-gov-800 uppercase tracking-wider">
              ROAD DISTRESS INVENTORY
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Road Damage Reports & Assessments
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Comprehensive audit inventory of potholes, cracks, and surface ravelling detected via Edge AI
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={exportCSV}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          {onOpenNewReportModal && (
            <button
              onClick={onOpenNewReportModal}
              className="px-4 py-2 rounded-xl bg-gov-800 hover:bg-gov-900 text-white text-xs font-bold shadow-md transition-colors flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Log Road Hazard</span>
            </button>
          )}
        </div>
      </div>

      {/* Search & Multi-Filters Toolbar */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Search */}
        <div className="relative flex-1 min-w-[240px]">
          <input
            type="text"
            placeholder="Search Report ID, Location, Vehicle, or Hazard Type..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-gov-600 bg-slate-50"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="p-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 font-medium focus:ring-1 focus:ring-gov-600 focus:outline-none"
          >
            <option value="All">All Damage Types</option>
            <option value="Pothole">Pothole</option>
            <option value="Alligator Crack">Alligator Crack</option>
            <option value="Transverse Crack">Transverse Crack</option>
            <option value="Road Surface Damage">Road Surface Damage</option>
          </select>

          <select
            value={filterSeverity}
            onChange={(e) => setFilterSeverity(e.target.value)}
            className="p-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 font-medium focus:ring-1 focus:ring-gov-600 focus:outline-none"
          >
            <option value="All">All Severities</option>
            <option value="Critical">🔴 Critical</option>
            <option value="High">🟠 High</option>
            <option value="Medium">🟡 Medium</option>
            <option value="Low">🟢 Low</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="p-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 font-medium focus:ring-1 focus:ring-gov-600 focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Verified">Verified</option>
            <option value="Work Order Created">Work Order Created</option>
            <option value="Assigned">Assigned</option>
            <option value="Repair Completed">Repair Completed</option>
          </select>
        </div>
      </div>

      {/* Main Table with all required 12 columns */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-bold bg-slate-50 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-3">Report ID</th>
                <th className="py-3 px-3">Damage Type</th>
                <th className="py-3 px-3">Location</th>
                <th className="py-3 px-3">Severity</th>
                <th className="py-3 px-3">Risk</th>
                <th className="py-3 px-3">Detected By</th>
                <th className="py-3 px-3">Vehicle</th>
                <th className="py-3 px-3">Detection Date</th>
                <th className="py-3 px-3">Verification</th>
                <th className="py-3 px-3">Repair Status</th>
                <th className="py-3 px-3">Estimated Cost</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredDamages.length === 0 ? (
                <tr>
                  <td colSpan="12" className="py-12 text-center text-slate-400">
                    No road damage records matching your search filters.
                  </td>
                </tr>
              ) : (
                filteredDamages.map((d) => {
                  const isCritical = d.severity === 'Critical';
                  return (
                    <tr key={d.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-3 font-mono font-bold text-slate-900">{d.id}</td>
                      <td className="py-3 px-3 font-semibold text-slate-800">{d.damage_type}</td>
                      <td className="py-3 px-3 text-slate-600 max-w-[190px] truncate" title={d.location_name}>
                        {d.location_name}
                      </td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isCritical ? 'bg-red-100 text-red-800' :
                          d.severity === 'High' ? 'bg-orange-100 text-orange-800' :
                          'bg-amber-100 text-amber-800'
                        }`}>
                          {d.severity}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-slate-700">{d.risk_score}/100</td>
                      <td className="py-3 px-3 text-slate-500 truncate max-w-[110px]">{d.detected_by}</td>
                      <td className="py-3 px-3 font-mono text-slate-700">{d.vehicle_id || 'N/A'}</td>
                      <td className="py-3 px-3 text-slate-500 font-mono text-[11px]">{d.detected_at?.split(' ')[0]}</td>
                      <td className="py-3 px-3">
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                          <ShieldCheck className="w-3 h-3" />
                          <span>Sensor Match</span>
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                          d.status === 'Repair Completed' ? 'bg-emerald-100 text-emerald-800' :
                          d.status === 'Work Order Created' ? 'bg-blue-100 text-blue-800' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {d.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-gov-800">
                        ₹{d.estimated_repair_cost?.toLocaleString() || '3,450'}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => onSelectDamage(d)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                            title="View Full Detail Page"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          {!d.work_order_id && onCreateWorkOrder && (
                            <button
                              onClick={() => onCreateWorkOrder(d)}
                              className="px-2 py-1 rounded-lg bg-gov-800 hover:bg-gov-900 text-white font-bold text-[11px] transition-colors"
                              title="Create Work Order"
                            >
                              Work Order
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer info */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 font-mono">
          <span>Showing {filteredDamages.length} of {damages.length} reports</span>
          <span>Government SOR Schedule: PWD-SOR-2026-V2</span>
        </div>
      </div>
    </div>
  );
};

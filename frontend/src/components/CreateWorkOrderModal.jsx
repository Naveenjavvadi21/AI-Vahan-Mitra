import React, { useState, useEffect } from 'react';
import { 
  X, 
  Briefcase, 
  Calendar, 
  DollarSign, 
  MapPin, 
  Building2, 
  Users, 
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';

export const CreateWorkOrderModal = ({ damage, isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    title: '',
    priority: 'High',
    assigned_department: 'Public Works Department (PWD) Division 1',
    assigned_team: 'Rapid Response Patch Team Alpha',
    contractor: 'Apex Infra Maintenance Ltd',
    estimated_budget: 4350.0,
    expected_completion: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]
  });

  useEffect(() => {
    if (damage) {
      setFormData({
        title: damage.description 
          ? `Work Order - ${damage.damage_type || 'Road Repair'}: ${damage.location_name || 'Designated Corridor'}`
          : `Emergency Patch - ${damage.damage_type || 'Road Distress'} at ${damage.location_name || 'Designated Corridor'}`,
        priority: damage.priority || (damage.severity === 'Critical' ? 'Critical' : 'High'),
        assigned_department: 'Public Works Department (PWD) Division 1',
        assigned_team: 'Rapid Response Patch Team Alpha',
        contractor: 'Apex Infra Maintenance Ltd',
        estimated_budget: damage.estimated_repair_cost || 4350.0,
        expected_completion: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]
      });
    }
  }, [damage]);

  if (!isOpen || !damage) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      road_damage_id: damage.id,
      location: damage.location_name,
      damage_type: damage.damage_type,
      ...formData
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gov-800 flex items-center justify-center text-white shadow-md">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Generate Government Work Order
              </h3>
              <p className="text-xs text-slate-500">
                Dispatches repair crew with official PWD / SOR allocation
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {/* Linked Hazard Summary Card */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase">Linked Hazard</span>
              <p className="font-bold text-slate-800">{damage.id} — {damage.damage_type}</p>
              <p className="text-slate-500 text-[11px] truncate max-w-sm">{damage.location_name}</p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-red-100 text-red-800">
              Risk: {damage.risk_score}/100
            </span>
          </div>

          {/* Title */}
          <div>
            <label className="block text-slate-700 font-bold mb-1">Work Order Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full p-2.5 rounded-lg border border-slate-300 text-slate-800 font-medium focus:ring-2 focus:ring-gov-600 focus:outline-none"
              required
            />
          </div>

          {/* Priority & Department */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Priority</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-slate-300 text-slate-800 font-medium focus:ring-2 focus:ring-gov-600 focus:outline-none"
              >
                <option value="Critical">🔴 Critical (24h Target)</option>
                <option value="High">🟠 High (48h Target)</option>
                <option value="Medium">🟡 Medium (5 Days)</option>
                <option value="Low">🟢 Low (Routine Schedule)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Assigned Department</label>
              <select
                value={formData.assigned_department}
                onChange={(e) => setFormData({ ...formData, assigned_department: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-slate-300 text-slate-800 font-medium focus:ring-2 focus:ring-gov-600 focus:outline-none"
              >
                <option value="Public Works Department (PWD) Division 1">PWD Division 1</option>
                <option value="National Highways Authority of India (NHAI)">NHAI Highway Safety</option>
                <option value="Municipal Corporation Road Maintenance">Municipal Corp (MCD)</option>
              </select>
            </div>
          </div>

          {/* Assigned Crew & Contractor */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Assigned Crew</label>
              <input
                type="text"
                value={formData.assigned_team}
                onChange={(e) => setFormData({ ...formData, assigned_team: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-slate-300 text-slate-800 font-medium focus:ring-2 focus:ring-gov-600 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Contractor / Agency</label>
              <input
                type="text"
                value={formData.contractor}
                onChange={(e) => setFormData({ ...formData, contractor: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-slate-300 text-slate-800 font-medium focus:ring-2 focus:ring-gov-600 focus:outline-none"
                required
              />
            </div>
          </div>

          {/* Estimated Budget & Target Date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">SOR Budget (₹ INR)</label>
              <input
                type="number"
                value={formData.estimated_budget}
                onChange={(e) => setFormData({ ...formData, estimated_budget: parseFloat(e.target.value) })}
                className="w-full p-2.5 rounded-lg border border-slate-300 text-slate-800 font-bold font-mono focus:ring-2 focus:ring-gov-600 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Expected Completion</label>
              <input
                type="date"
                value={formData.expected_completion}
                onChange={(e) => setFormData({ ...formData, expected_completion: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-slate-300 text-slate-800 font-medium focus:ring-2 focus:ring-gov-600 focus:outline-none"
                required
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-gov-800 hover:bg-gov-900 text-white font-bold shadow-md transition-colors flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Issue Official Work Order</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

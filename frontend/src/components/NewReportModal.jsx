import React, { useState } from 'react';
import { X, Plus, MapPin, Camera, AlertTriangle, CheckCircle2 } from 'lucide-react';

export const NewReportModal = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    damage_type: 'Pothole',
    location_name: 'Outer Ring Road near Munirka Flyover',
    latitude: 28.5580,
    longitude: 77.1720,
    severity: 'Critical',
    risk_score: 92,
    accelerometer_gforce: 3.35,
    description: 'Deep bituminous pavement loss with exposed sub-base aggregate posing high collision hazard.'
  });

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-base font-bold text-slate-900 mb-1">Log Verified Road Distress</h3>
        <p className="text-xs text-slate-500 mb-4">
          Manual engineer input or simulated vehicle patrol sensor packet.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Damage Classification</label>
            <select
              value={formData.damage_type}
              onChange={(e) => setFormData({ ...formData, damage_type: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold text-slate-800"
            >
              <option value="Pothole">Pothole</option>
              <option value="Alligator Crack">Alligator Crack</option>
              <option value="Transverse Crack">Transverse Crack</option>
              <option value="Road Surface Damage">Road Surface Damage</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Road Location / Corridor</label>
            <input
              type="text"
              value={formData.location_name}
              onChange={(e) => setFormData({ ...formData, location_name: e.target.value })}
              required
              className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-800"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Latitude</label>
              <input
                type="number"
                step="0.0001"
                value={formData.latitude}
                onChange={(e) => setFormData({ ...formData, latitude: parseFloat(e.target.value) })}
                required
                className="w-full p-2.5 rounded-xl border border-slate-300 font-mono text-slate-800"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Longitude</label>
              <input
                type="number"
                step="0.0001"
                value={formData.longitude}
                onChange={(e) => setFormData({ ...formData, longitude: parseFloat(e.target.value) })}
                required
                className="w-full p-2.5 rounded-xl border border-slate-300 font-mono text-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Severity</label>
              <select
                value={formData.severity}
                onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                className="w-full p-2 rounded-xl border border-slate-300 font-semibold text-slate-800"
              >
                <option value="Critical">🔴 Critical</option>
                <option value="High">🟠 High</option>
                <option value="Medium">🟡 Medium</option>
                <option value="Low">🟢 Low</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Risk (0-100)</label>
              <input
                type="number"
                value={formData.risk_score}
                onChange={(e) => setFormData({ ...formData, risk_score: parseInt(e.target.value) })}
                required
                className="w-full p-2 rounded-xl border border-slate-300 font-mono text-slate-800"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Impact (G)</label>
              <input
                type="number"
                step="0.1"
                value={formData.accelerometer_gforce}
                onChange={(e) => setFormData({ ...formData, accelerometer_gforce: parseFloat(e.target.value) })}
                required
                className="w-full p-2 rounded-xl border border-slate-300 font-mono text-slate-800"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Assessment Notes</label>
            <textarea
              rows="2"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-800"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-gov-800 hover:bg-gov-900 text-white font-bold"
            >
              Save Road Record
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

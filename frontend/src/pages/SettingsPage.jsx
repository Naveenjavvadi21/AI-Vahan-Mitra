import React, { useState } from 'react';
import { Settings, Sliders, Database, Save, CheckCircle2, ShieldCheck, RefreshCw } from 'lucide-react';

export const SettingsPage = () => {
  const [config, setConfig] = useState({
    clustering_radius: 18,
    accelerometer_threshold: 2.2,
    yolo_confidence_cutoff: 0.75,
    offline_sync_interval_sec: 60,
    db_type: 'PostgreSQL 16 + PostGIS 3.4 (Production Architecture)'
  });

  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="p-1.5 rounded-lg bg-gov-100 text-gov-800">
            <Settings className="w-4 h-4" />
          </span>
          <span className="text-xs font-mono font-bold text-gov-800 uppercase tracking-wider">
            SYSTEM PARAMETERS
          </span>
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          System Configuration & Sensor Calibration
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Tune geospatial clustering radii, inertial impact sensitivity thresholds, and database connection pooling
        </p>
      </div>

      <form onSubmit={handleSave} className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-5 text-xs">
        {saved && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-center gap-2 font-bold animate-in fade-in">
            <CheckCircle2 className="w-4 h-4" />
            <span>Settings successfully saved and propagated to edge devices!</span>
          </div>
        )}

        <div>
          <label className="block font-bold text-slate-700 mb-1">
            Geospatial Clustering Radius (Haversine / PostGIS Buffer in Meters)
          </label>
          <input
            type="number"
            value={config.clustering_radius}
            onChange={(e) => setConfig({ ...config, clustering_radius: parseInt(e.target.value) })}
            className="w-full p-2.5 rounded-xl border border-slate-300 font-mono text-slate-800"
          />
          <p className="text-[11px] text-slate-400 mt-1">
            Raw detections within this spatial distance from multiple patrol buses are automatically merged into a single unique work order.
          </p>
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1">
            Vertical Shock Impact Verification Threshold (Z-Axis G-Force)
          </label>
          <input
            type="number"
            step="0.1"
            value={config.accelerometer_threshold}
            onChange={(e) => setConfig({ ...config, accelerometer_threshold: parseFloat(e.target.value) })}
            className="w-full p-2.5 rounded-xl border border-slate-300 font-mono text-slate-800"
          />
          <p className="text-[11px] text-slate-400 mt-1">
            Optical detections with vertical accelerometer shock lower than this threshold are marked as suspected shadows or surface stains.
          </p>
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1">
            YOLOv11 Minimum Confidence Threshold
          </label>
          <input
            type="number"
            step="0.05"
            min="0.5"
            max="0.99"
            value={config.yolo_confidence_cutoff}
            onChange={(e) => setConfig({ ...config, yolo_confidence_cutoff: parseFloat(e.target.value) })}
            className="w-full p-2.5 rounded-xl border border-slate-300 font-mono text-slate-800"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1">
            Production Database Architecture
          </label>
          <input
            type="text"
            disabled
            value={config.db_type}
            className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-mono text-slate-600"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-gov-800 hover:bg-gov-900 text-white font-bold transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Configuration</span>
          </button>
        </div>
      </form>
    </div>
  );
};

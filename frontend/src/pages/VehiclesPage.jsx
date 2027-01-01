import React, { useState } from 'react';
import { 
  Truck, 
  Cpu, 
  Wifi, 
  MapPin, 
  Activity, 
  Camera, 
  RefreshCw, 
  Plus, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  ShieldCheck,
  X,
  Server,
  Zap
} from 'lucide-react';

export const VehiclesPage = ({ vehicles = [], onRegisterVehicle }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newVehicle, setNewVehicle] = useState({
    vehicle_number: 'DL-01-EA-5590',
    vehicle_type: 'State Electric City Bus (Route 212)',
    driver_name: 'Harish Chandra',
    department: 'State Transport Fleet',
    current_location: 'Outer Ring Road Subroto Park'
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'ONLINE': return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'SYNCING': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'WARNING': return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'OFFLINE': return 'bg-slate-100 text-slate-700 border-slate-300';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  const handleCreateVehicle = (e) => {
    e.preventDefault();
    if (onRegisterVehicle) {
      onRegisterVehicle(newVehicle);
    }
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-lg bg-gov-100 text-gov-800">
              <Truck className="w-4 h-4" />
            </span>
            <span className="text-xs font-mono font-bold text-gov-800 uppercase tracking-wider">
              IOT TELEMETRY & EDGE FLEET
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Vehicle & Edge Device Management
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time health of vehicle-mounted Raspberry Pi 4 edge kits, sensors, and offline sync queues
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 rounded-xl bg-gov-800 hover:bg-gov-900 text-white text-xs font-bold shadow-md transition-colors flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Register Edge Vehicle</span>
        </button>
      </div>

      {/* Offline-First Sync Architecture Banner */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-gov-950 to-slate-900 text-white shadow-sm border border-slate-800 space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Offline-First Edge Synchronization Architecture
            </span>
          </div>
          <span className="text-xs font-mono text-emerald-400">
            Local SQLite Buffer Active
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs font-mono">
          <div className="p-2.5 rounded-lg bg-slate-800/70 border border-slate-700">
            <span className="text-slate-400 block text-[10px]">SYNC STATUS: SYNCED</span>
            <span className="font-bold text-emerald-400">3 Vehicles Streamed</span>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-800/70 border border-slate-700">
            <span className="text-slate-400 block text-[10px]">PENDING SYNC</span>
            <span className="font-bold text-blue-400">13 Queued Records</span>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-800/70 border border-slate-700">
            <span className="text-slate-400 block text-[10px]">OFFLINE BUFFER</span>
            <span className="font-bold text-slate-300">Local Flash Memory</span>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-800/70 border border-slate-700">
            <span className="text-slate-400 block text-[10px]">RECOVERY ACTION</span>
            <span className="font-bold text-amber-400">Auto-Flush on 4G Lock</span>
          </div>
        </div>
      </div>

      {/* Vehicle Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {vehicles.map((v) => (
          <div key={v.id} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all space-y-4 text-xs">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gov-100 text-gov-800 flex items-center justify-center font-bold text-sm">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900">{v.vehicle_number}</h4>
                  <p className="text-slate-500 text-[11px]">{v.vehicle_type}</p>
                </div>
              </div>

              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusColor(v.status)}`}>
                {v.status}
              </span>
            </div>

            {/* Hardware & Location */}
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div>
                <span className="text-slate-400 block text-[10px] font-bold uppercase">Device ID</span>
                <span className="font-mono font-bold text-slate-800">{v.device_id}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] font-bold uppercase">Driver</span>
                <span className="font-medium text-slate-800">{v.driver_name}</span>
              </div>
              <div className="col-span-2">
                <span className="text-slate-400 block text-[10px] font-bold uppercase">Current Location</span>
                <span className="font-medium text-slate-800 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-gov-700 flex-shrink-0" />
                  <span className="truncate">{v.current_location}</span>
                </span>
              </div>
            </div>

            {/* Sensor Health Badges */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-2 font-mono text-[11px]">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  GPS Receiver:
                </span>
                <span className="font-bold text-slate-800">{v.gps_status}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Camera className="w-3.5 h-3.5 text-slate-400" />
                  IMX477 Road Camera:
                </span>
                <span className="font-bold text-emerald-700">{v.camera_status}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-slate-400" />
                  Accelerometer (IMU):
                </span>
                <span className="font-bold text-slate-800">{v.accelerometer_status}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Wifi className="w-3.5 h-3.5 text-slate-400" />
                  Cellular Modem:
                </span>
                <span className="font-bold text-slate-800">{v.network_status}</span>
              </div>
            </div>

            {/* Bottom Status */}
            <div className="pt-2 flex items-center justify-between text-[11px] text-slate-500 font-mono">
              <span>Last Sync: {v.last_sync}</span>
              <span className="font-bold text-gov-800">{v.total_detections_today} Detections Today</span>
            </div>
          </div>
        ))}
      </div>

      {/* Register Vehicle Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 relative">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-slate-900 mb-1">Register New IoT Vehicle</h3>
            <p className="text-xs text-slate-500 mb-4">
              Provisions a Raspberry Pi 4 edge device and connects it to the central cloud ingest pipeline.
            </p>

            <form onSubmit={handleCreateVehicle} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Vehicle Registration Number</label>
                <input
                  type="text"
                  value={newVehicle.vehicle_number}
                  onChange={(e) => setNewVehicle({ ...newVehicle, vehicle_number: e.target.value })}
                  required
                  className="w-full p-2.5 rounded-lg border border-slate-300 font-mono text-slate-800"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Vehicle Type / Route</label>
                <input
                  type="text"
                  value={newVehicle.vehicle_type}
                  onChange={(e) => setNewVehicle({ ...newVehicle, vehicle_type: e.target.value })}
                  required
                  className="w-full p-2.5 rounded-lg border border-slate-300 text-slate-800"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Driver Name</label>
                <input
                  type="text"
                  value={newVehicle.driver_name}
                  onChange={(e) => setNewVehicle({ ...newVehicle, driver_name: e.target.value })}
                  required
                  className="w-full p-2.5 rounded-lg border border-slate-300 text-slate-800"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Current Corridor / Depot</label>
                <input
                  type="text"
                  value={newVehicle.current_location}
                  onChange={(e) => setNewVehicle({ ...newVehicle, current_location: e.target.value })}
                  required
                  className="w-full p-2.5 rounded-lg border border-slate-300 text-slate-800"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-gov-800 hover:bg-gov-900 text-white font-bold"
                >
                  Confirm & Provision
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

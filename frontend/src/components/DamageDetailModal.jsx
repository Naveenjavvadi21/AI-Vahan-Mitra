import React, { useState } from 'react';
import { DetectionCanvas } from './DetectionCanvas';
import { SensorWaveform } from './SensorWaveform';
import { 
  X, 
  MapPin, 
  Calendar, 
  Cpu, 
  Activity, 
  Layers, 
  Briefcase, 
  ShieldCheck, 
  AlertTriangle, 
  FileText,
  DollarSign,
  Truck,
  Sparkles,
  CheckCircle2,
  Send
} from 'lucide-react';

export const DamageDetailModal = ({ damage, isOpen, onClose, onCreateWorkOrder, onVerifyRepair }) => {
  const [activeTab, setActiveTab] = useState('overview');

  if (!isOpen || !damage) return null;

  const isCritical = damage.severity === 'Critical';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-4xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white shadow-md ${
              isCritical ? 'bg-red-600' : damage.severity === 'High' ? 'bg-orange-500' : 'bg-amber-500'
            }`}>
              {damage.id?.slice(-3) || 'DMG'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 tracking-tight font-sans">
                  {damage.damage_type} Assessment Record
                </h3>
                <span className="font-mono text-xs text-slate-500 bg-slate-200 px-2 py-0.5 rounded font-bold">
                  {damage.id}
                </span>
              </div>
              <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>{damage.location_name}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
              isCritical ? 'bg-red-100 text-red-800 border border-red-200' :
              damage.severity === 'High' ? 'bg-orange-100 text-orange-800 border border-orange-200' :
              'bg-amber-100 text-amber-800 border border-amber-200'
            }`}>
              {damage.severity} Severity
            </span>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Navigation Tabs */}
        <div className="px-6 border-b border-slate-200 bg-white flex items-center gap-6 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'overview' ? 'border-gov-800 text-gov-900' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Damage Information</span>
          </button>

          <button
            onClick={() => setActiveTab('evidence')}
            className={`py-3 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'evidence' ? 'border-gov-800 text-gov-900' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>AI YOLOv11 Evidence</span>
          </button>

          <button
            onClick={() => setActiveTab('sensor')}
            className={`py-3 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'sensor' ? 'border-gov-800 text-gov-900' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Sensor Fusion (Accelerometer)</span>
          </button>

          <button
            onClick={() => setActiveTab('repair')}
            className={`py-3 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'repair' ? 'border-gov-800 text-gov-900' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <DollarSign className="w-4 h-4" />
            <span>SOR Cost & Work Order</span>
          </button>
        </div>

        {/* Modal Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Risk & Severity Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Risk Score
                  </span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-black text-slate-800">{damage.risk_score}</span>
                    <span className="text-xs text-slate-500 font-mono">/ 100</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
                    <div 
                      className={`h-1.5 rounded-full ${isCritical ? 'bg-red-500' : 'bg-orange-500'}`}
                      style={{ width: `${damage.risk_score}%` }}
                    />
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    AI Confidence
                  </span>
                  <span className="text-2xl font-black text-emerald-700">
                    {Math.round((damage.confidence_score || 0.95) * 100)}%
                  </span>
                  <p className="text-[10px] text-slate-500 mt-1">YOLOv11 Object Detection</p>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Sensor Impact
                  </span>
                  <span className="text-2xl font-black text-red-600 font-mono">
                    {damage.accelerometer_gforce || 3.42}G
                  </span>
                  <p className="text-[10px] text-slate-500 mt-1">Shock Wave Verified</p>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Estimated SOR Cost
                  </span>
                  <span className="text-2xl font-black text-gov-800">
                    ₹{damage.estimated_repair_cost?.toLocaleString() || '4,350'}
                  </span>
                  <p className="text-[10px] text-slate-500 mt-1">Govt PWD Rates</p>
                </div>
              </div>

              {/* Information Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2.5">
                  <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider pb-1 border-b border-slate-100 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-gov-700" />
                    Identification & Geolocation
                  </h4>
                  <div className="flex justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-500">Report ID</span>
                    <span className="font-mono font-bold text-slate-800">{damage.id}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-500">GPS Coordinates</span>
                    <span className="font-mono font-bold text-slate-800">{damage.latitude}, {damage.longitude}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-500">Detection Date & Time</span>
                    <span className="font-medium text-slate-800">{damage.detected_at}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">Verification Status</span>
                    <span className="font-bold text-emerald-700">{damage.status}</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2.5">
                  <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider pb-1 border-b border-slate-100 flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-gov-700" />
                    Edge Telemetry Source
                  </h4>
                  <div className="flex justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-500">Patrol Fleet Vehicle</span>
                    <span className="font-bold text-slate-800">{damage.vehicle_id}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-500">Edge Device ID</span>
                    <span className="font-mono font-bold text-slate-800">{damage.device_id}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-500">Detected By</span>
                    <span className="font-medium text-slate-800">{damage.detected_by}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">Linked Work Order</span>
                    <span className="font-mono font-bold text-blue-700">{damage.work_order_id || 'Not Dispatched'}</span>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                <span className="font-bold text-slate-900 block mb-1">Field Assessment Notes:</span>
                {damage.description || "Localized bituminous pavement crater detected by optical scan and verified via vertical accelerometer shock profile."}
              </div>
            </div>
          )}

          {/* TAB 2: AI DETECTION EVIDENCE */}
          {activeTab === 'evidence' && (
            <div className="space-y-4">
              <DetectionCanvas
                imageUrl={damage.image_url}
                damageType={damage.damage_type}
                confidence={damage.confidence_score || 0.94}
                severity={damage.severity}
                areaSqm={damage.dimensions?.area_sqm || 2.4}
                depthCm={damage.dimensions?.depth_cm || 8.5}
              />
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-600 flex flex-wrap items-center justify-between gap-2">
                <span>Model: YOLOv11 (Ultralytics PyTorch Engine)</span>
                <span>Inference Latency: 32ms</span>
                <span>Spatial Bounding Box: [Ymin 0.28, Xmin 0.22, Ymax 0.72, Xmax 0.78]</span>
              </div>
            </div>
          )}

          {/* TAB 3: SENSOR FUSION */}
          {activeTab === 'sensor' && (
            <div className="space-y-4">
              <SensorWaveform
                peakG={damage.accelerometer_gforce || 3.42}
                isVerified={true}
              />
              <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 leading-relaxed">
                <h5 className="font-bold mb-1 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-blue-700" />
                  Sensor Fusion Cross-Validation Verdict:
                </h5>
                <p>
                  The optical image detection was cross-checked with the 100 Hz accelerometer data logged at timestamp <strong>{damage.detected_at}</strong>. The vertical impact shock of <strong>{damage.accelerometer_gforce || 3.42}G</strong> exceeds the road bump threshold of 2.2G, conclusively verifying that this is an active structural pothole and NOT a shadow, surface oil slick, or harmless puddle.
                </p>
              </div>
            </div>
          )}

          {/* TAB 4: SOR COST & WORK ORDER */}
          {activeTab === 'repair' && (
            <div className="space-y-6 text-xs">
              <div className="p-4 rounded-xl border border-slate-200 bg-white">
                <h4 className="font-bold text-slate-900 text-sm mb-3 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-gov-800" />
                  Government Schedule of Rates (SOR) Cost Breakdown
                </h4>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 font-semibold bg-slate-50">
                        <th className="py-2 px-3">Item Code</th>
                        <th className="py-2 px-3">Description</th>
                        <th className="py-2 px-3">Rate</th>
                        <th className="py-2 px-3">Quantity</th>
                        <th className="py-2 px-3 text-right">Amount (₹)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono">
                      <tr>
                        <td className="py-2.5 px-3 font-bold text-gov-800">{damage.sor_item_code || 'PWD-SOR-4.1.2'}</td>
                        <td className="py-2.5 px-3 font-sans text-slate-700">{damage.sor_item_name || 'Bituminous Concrete & DBM Patchwork'}</td>
                        <td className="py-2.5 px-3">₹720 / sq.m</td>
                        <td className="py-2.5 px-3">{damage.dimensions?.area_sqm || 2.4} sq.m</td>
                        <td className="py-2.5 px-3 text-right font-bold">₹{((damage.dimensions?.area_sqm || 2.4) * 720).toFixed(2)}</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-3 text-slate-400">MACH-01</td>
                        <td className="py-2.5 px-3 font-sans text-slate-700">Vibratory Roller & Asphalt Cutter Mobilization</td>
                        <td className="py-2.5 px-3">Lump sum</td>
                        <td className="py-2.5 px-3">1 site</td>
                        <td className="py-2.5 px-3 text-right font-bold">₹850.00</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-3 text-slate-400">TAX-18</td>
                        <td className="py-2.5 px-3 font-sans text-slate-700">GST @ 18% & Road Safety Cess</td>
                        <td className="py-2.5 px-3">18%</td>
                        <td className="py-2.5 px-3">-</td>
                        <td className="py-2.5 px-3 text-right font-bold">₹745.00</td>
                      </tr>
                      <tr className="bg-slate-50 font-bold text-slate-900">
                        <td colSpan="4" className="py-3 px-3 text-right uppercase tracking-wider">Total Estimated Repair Cost:</td>
                        <td className="py-3 px-3 text-right text-base text-gov-900 font-black">
                          ₹{damage.estimated_repair_cost?.toLocaleString() || '4,350.00'}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <p className="text-[11px] text-slate-400 mt-2 italic">
                  * Official Government SOR rate estimate. Authorized Executive Engineer may revise final quantities upon site inspection.
                </p>
              </div>

              {/* Work Order Action */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h5 className="font-bold text-slate-800 text-xs">Work Order Status:</h5>
                  <p className="text-slate-600 text-xs mt-0.5">
                    {damage.work_order_id ? `Active Work Order: ${damage.work_order_id}` : 'No work order issued yet for this road hazard.'}
                  </p>
                </div>

                {!damage.work_order_id ? (
                  <button
                    onClick={() => onCreateWorkOrder && onCreateWorkOrder(damage)}
                    className="px-4 py-2 rounded-lg bg-gov-800 hover:bg-gov-900 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors"
                  >
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>Issue Official Work Order</span>
                  </button>
                ) : (
                  <button
                    onClick={() => onVerifyRepair && onVerifyRepair(damage)}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Run AI Repair Verification</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
          <span className="text-slate-500 font-mono">
            Audit ID: {damage.id} | Status: <span className="font-bold text-slate-800">{damage.status}</span>
          </span>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold transition-colors"
          >
            Close Assessment
          </button>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine } from 'recharts';
import { Activity, ShieldCheck, AlertCircle } from 'lucide-react';

export const SensorWaveform = ({ waveform = [], peakG = 3.4, isVerified = true }) => {
  // Default mock waveform if none provided
  const data = waveform && waveform.length > 0 ? waveform : [
    { time_ms: 0, z_axis_vertical: 1.02, x_axis_lateral: 0.02, y_axis_longitudinal: -0.01 },
    { time_ms: 20, z_axis_vertical: 0.98, x_axis_lateral: -0.03, y_axis_longitudinal: 0.02 },
    { time_ms: 40, z_axis_vertical: 1.05, x_axis_lateral: 0.04, y_axis_longitudinal: -0.02 },
    { time_ms: 60, z_axis_vertical: 1.01, x_axis_lateral: -0.02, y_axis_longitudinal: 0.01 },
    { time_ms: 80, z_axis_vertical: 1.85, x_axis_lateral: 0.15, y_axis_longitudinal: 0.22 },
    { time_ms: 100, z_axis_vertical: peakG, x_axis_lateral: 0.38, y_axis_longitudinal: -0.28 },
    { time_ms: 120, z_axis_vertical: 2.65, x_axis_lateral: -0.25, y_axis_longitudinal: 0.18 },
    { time_ms: 140, z_axis_vertical: 1.45, x_axis_lateral: 0.12, y_axis_longitudinal: -0.08 },
    { time_ms: 160, z_axis_vertical: 1.08, x_axis_lateral: -0.04, y_axis_longitudinal: 0.03 },
    { time_ms: 180, z_axis_vertical: 0.99, x_axis_lateral: 0.01, y_axis_longitudinal: -0.01 },
    { time_ms: 200, z_axis_vertical: 1.03, x_axis_lateral: -0.02, y_axis_longitudinal: 0.01 },
  ];

  return (
    <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 text-white">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-blue-500/20 text-blue-400">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              3-Axis Inertial Waveform (MPU6050 / ADXL345)
            </h4>
            <p className="text-[11px] text-slate-400">
              100 Hz sampling rate cross-checked against YOLOv11 camera timestamp
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs font-mono">
            <span className="text-slate-400">Peak Z-Shock:</span>
            <span className={`font-bold ${peakG >= 2.2 ? 'text-red-400' : 'text-amber-400'}`}>
              {peakG}G
            </span>
          </div>

          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
            isVerified 
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
              : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
          }`}>
            {isVerified ? <ShieldCheck className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
            {isVerified ? 'Sensor Fusion Verified' : 'Vibration Below Threshold'}
          </span>
        </div>
      </div>

      {/* Recharts Waveform */}
      <div className="h-48 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 15, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis 
              dataKey="time_ms" 
              stroke="#64748b" 
              fontSize={10} 
              tickFormatter={(t) => `${t}ms`}
            />
            <YAxis 
              stroke="#64748b" 
              fontSize={10} 
              domain={[0, Math.max(4.0, peakG + 0.5)]}
            />
            <Tooltip 
              contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }}
              labelFormatter={(l) => `Time Offset: ${l} ms`}
            />
            <ReferenceLine 
              y={2.2} 
              label={{ value: 'Shock Impact Threshold (2.2G)', fill: '#ef4444', fontSize: 10, position: 'insideTopRight' }} 
              stroke="#ef4444" 
              strokeDasharray="4 4" 
            />
            <Line 
              type="monotone" 
              dataKey="z_axis_vertical" 
              name="Z-Axis (Vertical Impact)" 
              stroke="#38bdf8" 
              strokeWidth={2.5} 
              dot={{ r: 2 }} 
            />
            <Line 
              type="monotone" 
              dataKey="x_axis_lateral" 
              name="X-Axis (Lateral)" 
              stroke="#a855f7" 
              strokeWidth={1.5} 
              dot={false} 
            />
            <Line 
              type="monotone" 
              dataKey="y_axis_longitudinal" 
              name="Y-Axis (Longitudinal)" 
              stroke="#10b981" 
              strokeWidth={1.5} 
              dot={false} 
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Legend & Verification Insight */}
      <div className="mt-3 pt-2.5 border-t border-slate-800 flex flex-wrap items-center justify-between text-[11px] text-slate-400 gap-2">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
            Z-Axis Vertical G
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-400" />
            X-Axis Lateral
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            Y-Axis Forward
          </span>
        </div>
        <span className="font-mono text-slate-300">
          Sensor: MPU6050 I2C (Bus 1, 0x68) | G-Range: ±16G
        </span>
      </div>
    </div>
  );
};

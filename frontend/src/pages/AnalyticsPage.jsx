import React from 'react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  CartesianGrid 
} from 'recharts';
import { 
  BarChart3, 
  PieChart as PieIcon, 
  TrendingUp, 
  CheckCircle2, 
  ShieldCheck, 
  Layers, 
  MapPin, 
  Clock, 
  DollarSign, 
  Truck 
} from 'lucide-react';

export const AnalyticsPage = ({ kpis = null, chartData = null }) => {
  // Preset defaults matching prompt spec
  const defaultKPIs = kpis || {
    detection_accuracy: 94.6,
    sensor_fusion_verification_rate: 96.2,
    average_repair_time_days: 2.4,
    duplicate_reduction_pct: 66.7,
    total_road_coverage_km: 1420,
    total_estimated_budget: 18450.0
  };

  const damageByType = chartData?.damage_by_type || [
    { name: 'Potholes', value: 58, color: '#ef4444' },
    { name: 'Alligator Cracks', value: 24, color: '#f97316' },
    { name: 'Transverse Cracks', value: 12, color: '#eab308' },
    { name: 'Surface Raveling', value: 6, color: '#3b82f6' }
  ];

  const damageBySeverity = chartData?.damage_by_severity || [
    { name: 'Critical', count: 14, color: '#ef4444' },
    { name: 'High', count: 28, color: '#f97316' },
    { name: 'Medium', count: 36, color: '#eab308' },
    { name: 'Low', count: 18, color: '#10b981' }
  ];

  const monthlyTrend = chartData?.monthly_trend || [
    { month: 'Apr', ai_detections: 120, citizen_reports: 45, repaired: 140 },
    { month: 'May', ai_detections: 180, citizen_reports: 60, repaired: 195 },
    { month: 'Jun', ai_detections: 310, citizen_reports: 110, repaired: 280 },
    { month: 'Jul (Monsoon)', ai_detections: 540, citizen_reports: 260, repaired: 490 },
    { month: 'Aug', ai_detections: 480, citizen_reports: 210, repaired: 460 },
    { month: 'Sep', ai_detections: 390, citizen_reports: 140, repaired: 375 }
  ];

  const zonePerformance = chartData?.zone_performance || [
    { zone: 'PWD Zone 1 (Central)', detected: 142, repaired: 128, efficiency: 90.1 },
    { zone: 'PWD Zone 2 (South)', detected: 184, repaired: 160, efficiency: 87.0 },
    { zone: 'NHAI Corridor 48', detected: 96, repaired: 91, efficiency: 94.8 },
    { zone: 'Municipal East', detected: 130, repaired: 102, efficiency: 78.5 }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="p-1.5 rounded-lg bg-gov-100 text-gov-800">
            <BarChart3 className="w-4 h-4" />
          </span>
          <span className="text-xs font-mono font-bold text-gov-800 uppercase tracking-wider">
            EXECUTIVE INTELLIGENCE & INFRASTRUCTURE KPIS
          </span>
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Pavement Condition Analytics Dashboard
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Data-driven decision making for municipal budget allocation, contractor SLAs, and road network resilience
        </p>
      </div>

      {/* 6 Required KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Detection Accuracy</span>
          <span className="text-2xl font-black text-gov-900 font-mono mt-1 block">
            {defaultKPIs.detection_accuracy}%
          </span>
          <span className="text-[10px] text-emerald-600 font-medium">YOLOv11 PyTorch</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Verification Rate</span>
          <span className="text-2xl font-black text-emerald-700 font-mono mt-1 block">
            {defaultKPIs.sensor_fusion_verification_rate}%
          </span>
          <span className="text-[10px] text-emerald-600 font-medium">Accelerometer Match</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Avg Repair Time</span>
          <span className="text-2xl font-black text-blue-700 font-mono mt-1 block">
            {defaultKPIs.average_repair_time_days} Days
          </span>
          <span className="text-[10px] text-blue-600 font-medium">From Detection</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Duplicate Reduction</span>
          <span className="text-2xl font-black text-purple-700 font-mono mt-1 block">
            {defaultKPIs.duplicate_reduction_pct}%
          </span>
          <span className="text-[10px] text-purple-600 font-medium">PostGIS Spatial Clustered</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Road Coverage</span>
          <span className="text-2xl font-black text-slate-800 font-mono mt-1 block">
            {defaultKPIs.total_road_coverage_km} km
          </span>
          <span className="text-[10px] text-slate-500 font-medium">Municipal Transit Network</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-gov-950 text-white shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total SOR Cost</span>
          <span className="text-xl font-black text-emerald-400 font-mono mt-1 block">
            ₹{(defaultKPIs.total_estimated_budget / 1000).toFixed(1)}k
          </span>
          <span className="text-[10px] text-slate-400 font-mono">Government Rates</span>
        </div>
      </div>

      {/* Row 1: Damage by Type & Severity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Damage by Type (Donut) */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
              <PieIcon className="w-4 h-4 text-gov-800" />
              Road Damage Distribution by Distress Type
            </h3>
            <span className="text-xs text-slate-500 font-mono">Total: 100%</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={damageByType}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {damageByType.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Damage by Severity (Bar) */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-gov-800" />
              Hazards by Severity Level (Prioritization)
            </h3>
            <span className="text-xs text-slate-500 font-mono">Count</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={damageBySeverity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" fontSize={11} stroke="#64748b" />
                <YAxis fontSize={11} stroke="#64748b" />
                <Tooltip />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {damageBySeverity.map((entry, index) => (
                    <Cell key={`cell-sev-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 2: Monthly Trend (AI vs Citizen vs Repaired) */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-gov-800" />
              Monthly Detection & Repair Velocity Trend
            </h3>
            <p className="text-xs text-slate-500">
              Correlates monsoon seasonality with automated patrol detections and citizen submissions
            </p>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyTrend}>
              <defs>
                <linearGradient id="colorAI" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0b406e" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#0b406e" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorCitizen" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorRepaired" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" fontSize={11} stroke="#64748b" />
              <YAxis fontSize={11} stroke="#64748b" />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              <Area type="monotone" dataKey="ai_detections" name="AI Edge Patrol Detections" stroke="#0b406e" fillOpacity={1} fill="url(#colorAI)" strokeWidth={2} />
              <Area type="monotone" dataKey="citizen_reports" name="Citizen Submissions" stroke="#10b981" fillOpacity={1} fill="url(#colorCitizen)" strokeWidth={2} />
              <Area type="monotone" dataKey="repaired" name="Completed & AI Verified" stroke="#f59e0b" fillOpacity={1} fill="url(#colorRepaired)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

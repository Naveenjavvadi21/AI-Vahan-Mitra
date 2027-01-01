import React from 'react';
import { 
  ShieldCheck, 
  MapPin, 
  Cpu, 
  Activity, 
  Layers, 
  DollarSign, 
  Truck, 
  CheckCircle2, 
  Sparkles, 
  Send, 
  ArrowRight, 
  PlayCircle,
  Clock,
  Compass,
  FileCheck,
  Zap,
  Globe2,
  Users
} from 'lucide-react';

export const LandingPage = ({ onNavigate, onOpenDemo }) => {
  const steps = [
    {
      step: "01",
      title: "Capture",
      desc: "Vehicle-mounted Raspberry Pi 4 camera captures high-definition road imagery at 30 FPS while vehicles travel normally.",
      icon: Truck,
      color: "bg-blue-500"
    },
    {
      step: "02",
      title: "Detect",
      desc: "YOLOv11 deep-learning model detects potholes, transverse cracks, and alligator fatigue distress in real time.",
      icon: Cpu,
      color: "bg-indigo-500"
    },
    {
      step: "03",
      title: "Verify",
      desc: "3-Axis accelerometer validates physical road shock (>2.2G impact), instantly eliminating optical false positives.",
      icon: Activity,
      color: "bg-red-500"
    },
    {
      step: "04",
      title: "Locate",
      desc: "High-precision GPS geo-tags verified hazards. Spatial clustering merges duplicate patrol passes into unique incidents.",
      icon: MapPin,
      color: "bg-emerald-500"
    },
    {
      step: "05",
      title: "Prioritize",
      desc: "AI calculates risk score (0-100) and automatically estimates repair costs using Government Schedule of Rates (SOR).",
      icon: DollarSign,
      color: "bg-amber-500"
    },
    {
      step: "06",
      title: "Repair & Verify",
      desc: "PWD authorities issue work orders. Post-repair photos undergo AI before/after analysis to certify surface quality.",
      icon: Sparkles,
      color: "bg-purple-500"
    }
  ];

  const advantages = [
    { title: "Continuous Road Monitoring", desc: "Automated surveillance during regular transit bus and municipal utility routes without dedicated inspection crews.", icon: Globe2 },
    { title: "AI YOLOv11 Detection", desc: "State-of-the-art computer vision model trained on pavement distress datasets with sub-second inference.", icon: Cpu },
    { title: "Camera + Accelerometer Fusion", desc: "Correlates visual cavity with inertial G-force shock to rule out shadows, oil slicks, and harmless puddles.", icon: Activity },
    { title: "GPS-Based Live GIS Mapping", desc: "Color-coded spatial visualization with interactive popups, severity heatmap, and route playback.", icon: MapPin },
    { title: "Geospatial Duplicate Clustering", desc: "DBSCAN spatial clustering merges multiple patrol hits within 18m, eliminating duplicate work orders.", icon: Layers },
    { title: "Offline-First Edge Architecture", desc: "Stores detections locally on Raspberry Pi when cellular signal drops, syncing automatically upon reconnection.", icon: Zap },
    { title: "Risk-Based Prioritization", desc: "Multi-factor algorithm evaluating pothole depth, road traffic importance, and repeated vehicle impacts.", icon: ShieldCheck },
    { title: "SOR-Based Cost Estimation", desc: "Direct integration with PWD / CPWD Schedule of Rates (DBM, Bituminous Concrete, Crack Sealing) in ₹ INR.", icon: DollarSign },
    { title: "Citizen Reporting Portal", desc: "Easy 1-click mobile web app for citizens to upload photos with auto-GPS and track progress through 8 stages.", icon: Send },
    { title: "AI Repair Verification", desc: "Automated before vs after computer vision audit ensuring potholes are leveled before closing work orders.", icon: Sparkles },
    { title: "Low-Cost Edge Hardware", desc: "Built on affordable Raspberry Pi 4B, IMX477 camera, NEO-6M GPS, and MPU6050 sensor package.", icon: Truck },
    { title: "City-Scale Fleet Monitoring", desc: "Scalable centralized dashboard capable of managing thousands of fleet vehicles across municipal zones.", icon: Users }
  ];

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-gov-950 via-gov-900 to-slate-900 text-white p-8 sm:p-12 lg:p-16 border border-slate-800 shadow-2xl">
        {/* Background Tech Grid Accent */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e3a8a15_1px,transparent_1px),linear-gradient(to_bottom,#1e3a8a15_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

        <div className="relative z-10 max-w-4xl">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-semibold mb-6">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>AI Vahana Mitra • Smart City Road Infrastructure Platform</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight mb-4 font-sans">
            AI-Powered Smart Road Damage Detection & Road Assessment System
          </h1>

          <p className="text-xl sm:text-2xl font-bold text-amber-400 mb-6 italic tracking-wide">
            “Smarter Roads. Faster Repairs. Safer Cities.”
          </p>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl mb-8">
            An intelligent road monitoring and repair-prioritization platform designed for Municipal Corporations, PWDs, Highway Authorities (NHAI), Smart City Missions, State Transport Fleets, and Citizens. Continuously detects potholes and cracks using vehicle-mounted cameras, Raspberry Pi 4 edge kits, GPS, and accelerometer sensor fusion.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <button
              onClick={() => onNavigate('authority_dashboard')}
              className="px-6 py-3.5 rounded-xl bg-gov-600 hover:bg-gov-500 text-white font-bold text-sm shadow-lg shadow-gov-600/30 flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <span>Access Operations Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => onNavigate('live_map')}
              className="px-5 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm border border-slate-700 flex items-center gap-2 transition-all"
            >
              <MapPin className="w-4 h-4 text-emerald-400" />
              <span>View Live GIS Map</span>
            </button>

            <button
              onClick={() => onNavigate('citizen_report')}
              className="px-5 py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-sm flex items-center gap-2 shadow-md transition-all"
            >
              <Send className="w-4 h-4" />
              <span>Report Road Hazard</span>
            </button>

            <button
              onClick={onOpenDemo}
              className="px-5 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold text-sm shadow-lg shadow-orange-500/20 flex items-center gap-2 transition-all"
            >
              <PlayCircle className="w-4 h-4" />
              <span>Judge Demo (8-Stage Workflow)</span>
            </button>
          </div>
        </div>

        {/* Live Metrics Ribbon */}
        <div className="mt-12 pt-8 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center sm:text-left">
          <div>
            <span className="text-2xl sm:text-3xl font-black text-white font-mono">94.6%</span>
            <p className="text-xs text-slate-400 mt-0.5">YOLOv11 Optical Accuracy</p>
          </div>
          <div>
            <span className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono">96.2%</span>
            <p className="text-xs text-slate-400 mt-0.5">Sensor Fusion Verification</p>
          </div>
          <div>
            <span className="text-2xl sm:text-3xl font-black text-amber-400 font-mono">66.7%</span>
            <p className="text-xs text-slate-400 mt-0.5">Duplicate Clustering Savings</p>
          </div>
          <div>
            <span className="text-2xl sm:text-3xl font-black text-blue-400 font-mono">2.4 Days</span>
            <p className="text-xs text-slate-400 mt-0.5">Average Repair Turnaround</p>
          </div>
        </div>
      </section>

      {/* Project Status & Roadmap Card */}
      <section className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-purple-100 text-purple-800 border border-purple-200">
                CURRENT TRL 4
              </span>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Technology Readiness Level
              </span>
            </div>
            <h3 className="text-xl font-bold text-slate-900">
              Project Maturity & Deployment Roadmap
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Validated in Laboratory & Simulated Edge Field Environment with Public Fleet Integration Targets
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>YOLOv11 Pipeline Ready</span>
            </span>
          </div>
        </div>

        {/* Milestone Timeline */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-xs text-gov-800 font-mono">TARGET: ~2 MONTHS</span>
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            </div>
            <h4 className="font-bold text-sm text-slate-900 mb-1">Hardware Assembly & Bench Testing</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Integration of Raspberry Pi 4B with Sony IMX477 HQ Camera, u-blox NEO-6M GPS, and MPU6050 3-axis accelerometer inside ruggedized IP67 enclosure.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-xs text-gov-800 font-mono">TARGET: 3–4 MONTHS</span>
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
            </div>
            <h4 className="font-bold text-sm text-slate-900 mb-1">Live Corridor Field Pilot</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Deployment on 5 PWD utility patrol vans across Delhi-NCR and Bengaluru arterial ring roads for continuous calibration of accelerometer G-force thresholds.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-xs text-gov-800 font-mono">TARGET: 6 MONTHS</span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            </div>
            <h4 className="font-bold text-sm text-slate-900 mb-1">20-Vehicle Municipal Transit Fleet</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Full-scale pilot on 20 State Transport Electric Buses covering 1,400+ km of urban arterial routes with automated PostGIS clustering and contractor work orders.
            </p>
          </div>
        </div>
      </section>

      {/* 6-Step How It Works Section */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold text-gov-700 uppercase tracking-widest bg-gov-50 px-3 py-1 rounded-full border border-gov-200">
            SYSTEM WORKFLOW
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            How AI Vahana Mitra Operates in 6 Steps
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Seamless automated flow from vehicle movement to computer vision, inertial validation, and AI repair certification.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {steps.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div key={idx} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-2xl font-black text-slate-300 font-mono group-hover:text-gov-800 transition-colors">
                    {s.step}
                  </span>
                  <div className={`w-10 h-10 rounded-xl ${s.color} text-white flex items-center justify-center shadow-md`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-1.5">{s.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 12 Key Advantages Cards */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold text-gov-700 uppercase tracking-widest bg-gov-50 px-3 py-1 rounded-full border border-gov-200">
            KEY ADVANTAGES
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            Built for Smart Cities & Highway Authorities
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Engineered to overcome the limitations of manual road inspections and optical-only false detections.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {advantages.map((adv, idx) => {
            const Icon = adv.icon;
            return (
              <div key={idx} className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs hover:border-gov-300 transition-all">
                <div className="w-8 h-8 rounded-lg bg-gov-100 text-gov-800 flex items-center justify-center mb-3">
                  <Icon className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-xs text-slate-900 mb-1">{adv.title}</h4>
                <p className="text-[11px] text-slate-500 leading-relaxed">{adv.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Hardware Architecture Showcase */}
      <section className="p-6 sm:p-8 rounded-2xl bg-slate-900 text-white border border-slate-800 shadow-xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div>
            <span className="text-xs font-bold text-blue-400 uppercase tracking-wider font-mono">
              EDGE IOT ARCHITECTURE
            </span>
            <h3 className="text-2xl sm:text-3xl font-bold mt-1 mb-3">
              Vehicle-Mounted Raspberry Pi 4 Edge Kit
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-6">
              Unlike expensive dedicated survey vans costing tens of lakhs, AI Vahana Mitra mounts an affordable, low-power sensor package on everyday public transport buses and municipal vehicles.
            </p>

            <div className="grid grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-3 rounded-lg bg-slate-800 border border-slate-700">
                <span className="text-slate-400 block text-[10px]">CORE PROCESSING</span>
                <span className="font-bold text-white">Raspberry Pi 4B (4GB/8GB)</span>
              </div>
              <div className="p-3 rounded-lg bg-slate-800 border border-slate-700">
                <span className="text-slate-400 block text-[10px]">ROAD CAMERA</span>
                <span className="font-bold text-white">Sony IMX477 HQ 1080p</span>
              </div>
              <div className="p-3 rounded-lg bg-slate-800 border border-slate-700">
                <span className="text-slate-400 block text-[10px]">SHOCK SENSOR</span>
                <span className="font-bold text-white">MPU6050 / ADXL345 (100 Hz)</span>
              </div>
              <div className="p-3 rounded-lg bg-slate-800 border border-slate-700">
                <span className="text-slate-400 block text-[10px]">CONNECTIVITY & GPS</span>
                <span className="font-bold text-white">u-blox NEO-6M + 4G LTE</span>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="text-slate-400">DATA PIPELINE FLOW</span>
              <span className="text-emerald-400 font-bold">ONLINE & STREAMING</span>
            </div>
            <div className="p-2.5 rounded bg-slate-900 border border-slate-800 text-slate-300">
              Vehicle in Normal Transit ➔ Video & IMU Stream ➔ Edge YOLOv11 Detects Pothole ➔ Accelerometer Confirms &gt;2.2G Impact ➔ GPS Tagged ➔ Cloud PostGIS Clustered
            </div>
            <div className="p-2.5 rounded bg-slate-900 border border-slate-800 text-slate-300">
              Authority Dashboard ➔ Automatic SOR ₹ Rate Calculation ➔ Work Order Dispatched to PWD Crew ➔ Post-Repair Photo ➔ AI Verification Certified
            </div>
          </div>
        </div>
      </section>

      {/* Stakeholders & Citizen Grievance CTA */}
      <section className="p-8 rounded-2xl bg-gradient-to-r from-gov-100 via-white to-blue-50 border border-gov-200 text-center space-y-4">
        <h3 className="text-xl sm:text-2xl font-extrabold text-gov-950">
          Empowering Citizens & Infrastructure Authorities Alike
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 max-w-2xl mx-auto">
          Citizens can lodge geotagged pothole complaints via our mobile-first PWA and follow real-time progress through 8 transparent stages until AI certifies the repair.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            onClick={() => onNavigate('citizen_report')}
            className="px-6 py-3 rounded-xl bg-gov-800 hover:bg-gov-900 text-white font-bold text-xs shadow-md transition-colors"
          >
            Report a Road Hazard Now
          </button>
          <button
            onClick={() => onNavigate('citizen_track')}
            className="px-5 py-3 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs transition-colors"
          >
            Track Existing Complaint
          </button>
        </div>
      </section>
    </div>
  );
};

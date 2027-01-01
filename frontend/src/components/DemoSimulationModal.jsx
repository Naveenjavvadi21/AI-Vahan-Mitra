import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { 
  Play, 
  RotateCcw, 
  CheckCircle2, 
  AlertTriangle, 
  Cpu, 
  MapPin, 
  Briefcase, 
  ShieldCheck, 
  X, 
  ArrowRight,
  Truck,
  Activity,
  DollarSign,
  Sparkles
} from 'lucide-react';

export const DemoSimulationModal = ({ isOpen, onClose, onFinish }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [simulationData, setSimulationData] = useState(null);

  const steps = [
    {
      title: "1. Vehicle Normal Patrol",
      subtitle: "State Electric Bus DL-01-EA-4821 travels normally along Ring Road",
      icon: Truck,
      badge: "Edge Hardware Active",
      details: "Raspberry Pi 4B edge kit captures 30 FPS video feed and streams IMU telemetry over 4G LTE."
    },
    {
      title: "2. YOLOv11 Computer Vision Detection",
      subtitle: "Real-time edge model identifies road surface cavity",
      icon: Cpu,
      badge: "Confidence: 95%",
      details: "Bounding box localized with high confidence. Initial classification: Pothole (Critical depth ~9.2 cm)."
    },
    {
      title: "3. Accelerometer Shock Verification",
      subtitle: "Sensor Fusion Engine validates 3.48G vertical shock spike",
      icon: Activity,
      badge: "3.48G Impact",
      details: "Vertical Z-axis G-force spike (> 2.2G threshold) cross-correlates optical anomaly with physical wheel jolt. False optical positives (shadows/oil) eliminated!"
    },
    {
      title: "4. GPS Tagging & Geospatial Clustering",
      subtitle: "Deduplication algorithm clusters multiple vehicle passes",
      icon: MapPin,
      badge: "Clustered DBSCAN",
      details: "PostGIS Haversine clustering merges 3 redundant hits from Bus #419 and Patrol Van #4 within 18 meters into a single unique incident."
    },
    {
      title: "5. Severity & SOR Cost Calculation",
      subtitle: "Government Schedule of Rates pricing engine activated",
      icon: DollarSign,
      badge: "Cost: ₹4,650",
      details: "PWD-SOR-4.1.2 item applied (DBM + Bituminous Concrete patch @ ₹720/m² + Compactor machinery + 18% GST). Priority: CRITICAL (Risk 96/100)."
    },
    {
      title: "6. Authority Issues Work Order",
      subtitle: "Work Order #WO-2026-081 dispatched to PWD Alpha Crew",
      icon: Briefcase,
      badge: "Team Dispatched",
      details: "Work order created with geo-coordinates, road damage evidence, and SOR estimated budget allocated to Rapid Response Team."
    },
    {
      title: "7. Repair Crew Executes Asphalt Patch",
      subtitle: "Contractor completes cutting, tack coat, and roller compaction",
      icon: CheckCircle2,
      badge: "Patch Completed",
      details: "Contractor uploads post-repair road photograph for mandatory digital certification."
    },
    {
      title: "8. AI Repair Verification & Closure",
      subtitle: "Dual-spectral before vs after surface analysis confirms quality",
      icon: Sparkles,
      badge: "Verified: 97.2%",
      details: "AI certifies smooth surface leveling and elimination of cavity. Digital sign-off recorded in immutable audit log. Case CLOSED."
    }
  ];

  // Auto-play timer
  useEffect(() => {
    let timer;
    if (isRunning && currentStep < steps.length - 1) {
      timer = setTimeout(() => {
        setCurrentStep(prev => prev + 1);
      }, 4000);
    } else if (currentStep === steps.length - 1 && isRunning) {
      setIsRunning(false);
      // Trigger backend simulation recording
      api.runJudgeDemoSimulation().then(data => setSimulationData(data));
    }
    return () => clearTimeout(timer);
  }, [isRunning, currentStep, steps.length]);

  if (!isOpen) return null;

  const handleStart = () => {
    setCurrentStep(0);
    setIsRunning(true);
  };

  const handleReset = () => {
    setIsRunning(false);
    setCurrentStep(0);
  };

  const handleStepClick = (index) => {
    setIsRunning(false);
    setCurrentStep(index);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-4xl bg-slate-900 rounded-2xl border border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 bg-slate-950 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center text-white shadow-md">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white tracking-tight">
                  End-to-End Judge Demonstration Workflow
                </h3>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Full 8-Stage Lifecycle
                </span>
              </div>
              <p className="text-xs text-slate-400">
                From Edge Vehicle Patrol & YOLOv11 Detection to Sensor Fusion, SOR Costing & AI Repair Verification
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-800/80 border border-slate-700">
            <div className="flex items-center gap-2">
              <button
                onClick={handleStart}
                disabled={isRunning}
                className="px-4 py-2 rounded-lg bg-gov-600 hover:bg-gov-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-2 shadow-md transition-all"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{isRunning ? 'Demonstrating...' : 'Start Automated Walkthrough'}</span>
              </button>

              <button
                onClick={handleReset}
                className="px-3.5 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="text-xs text-slate-400 font-mono">
              Stage <span className="text-white font-bold">{currentStep + 1}</span> of {steps.length}
            </div>
          </div>

          {/* Stepper Progress Indicator */}
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {steps.map((step, idx) => {
              const isPassed = idx < currentStep;
              const isCurrent = idx === currentStep;
              const Icon = step.icon;

              return (
                <button
                  key={idx}
                  onClick={() => handleStepClick(idx)}
                  className={`
                    p-2 rounded-xl border text-left transition-all flex flex-col items-center text-center
                    ${isCurrent 
                      ? 'bg-amber-500/15 border-amber-500 text-white ring-2 ring-amber-500/30' 
                      : isPassed 
                      ? 'bg-slate-800/90 border-emerald-500/50 text-emerald-400' 
                      : 'bg-slate-800/40 border-slate-800 text-slate-500 hover:bg-slate-800/70'}
                  `}
                >
                  <div className={`
                    w-7 h-7 rounded-lg flex items-center justify-center mb-1.5 text-xs font-bold
                    ${isCurrent ? 'bg-amber-500 text-slate-950' : isPassed ? 'bg-emerald-500 text-slate-950' : 'bg-slate-700 text-slate-400'}
                  `}>
                    {isPassed ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                  </div>
                  <span className="text-[10px] font-semibold line-clamp-1">
                    {step.title.split('.')[1] || step.title}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Stage Deep Dive Card */}
          <div className="p-5 rounded-xl bg-gradient-to-br from-slate-800 to-slate-850 border border-slate-700 shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
                {steps[currentStep].badge}
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Corridor: Ring Road Lajpat Nagar (Delhi Smart City)
              </span>
            </div>

            <h4 className="text-lg font-bold text-white mb-1">
              {steps[currentStep].title}
            </h4>
            <p className="text-sm text-slate-300 mb-4 font-medium">
              {steps[currentStep].subtitle}
            </p>

            <div className="p-3.5 rounded-lg bg-slate-900/90 border border-slate-700/80 text-xs text-slate-300 leading-relaxed font-mono">
              <span className="text-emerald-400 font-bold block mb-1">TECHNICAL EXECUTION:</span>
              {steps[currentStep].details}
            </div>

            {/* Stage Visual Simulation Elements */}
            {currentStep === 1 && (
              <div className="mt-4 p-3 bg-slate-950 rounded-lg border border-slate-800 flex items-center gap-4 text-xs font-mono text-slate-300">
                <span className="text-blue-400">YOLOv11 Tensor:</span>
                <span>[0.28, 0.22, 0.72, 0.78]</span>
                <span className="text-slate-500">|</span>
                <span className="text-emerald-400">Inference: 32 ms</span>
                <span className="text-slate-500">|</span>
                <span className="text-purple-400">Model: yolov11m-road.pt</span>
              </div>
            )}

            {currentStep === 2 && (
              <div className="mt-4 p-3 bg-slate-950 rounded-lg border border-red-900/40 flex items-center gap-4 text-xs font-mono text-slate-300">
                <span className="text-red-400 font-bold">Z-Impact: 3.48G (SPIKE CONFIRMED)</span>
                <span className="text-slate-500">|</span>
                <span>Threshold: &gt; 2.2G</span>
                <span className="text-slate-500">|</span>
                <span className="text-emerald-400">Verdict: TRUE HAZARD (False Positive Rejected)</span>
              </div>
            )}

            {currentStep === 4 && (
              <div className="mt-4 p-3 bg-slate-950 rounded-lg border border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                <div>
                  <span className="text-slate-500 block text-[10px]">SOR ITEM</span>
                  <span className="text-white font-bold">PWD-SOR-4.1.2</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">QUANTITY</span>
                  <span className="text-white font-bold">2.4 sq.m</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">BASE RATE</span>
                  <span className="text-white font-bold">₹720 / sq.m</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">TOTAL ESTIMATE</span>
                  <span className="text-emerald-400 font-bold">₹4,650.00</span>
                </div>
              </div>
            )}

            {currentStep === 7 && (
              <div className="mt-4 p-3 bg-emerald-950/40 rounded-lg border border-emerald-800 flex items-center justify-between text-xs font-mono text-emerald-300">
                <span className="font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  AI Verification Score: 97.2% Match (Pothole Cavity Resolved)
                </span>
                <span className="bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/40">
                  PASSED PWD STANDARDS
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
          <button
            onClick={() => setCurrentStep(prev => Math.max(0, prev - 1))}
            disabled={currentStep === 0}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 text-xs font-semibold transition-colors"
          >
            Previous Stage
          </button>

          <div className="flex items-center gap-2">
            {currentStep < steps.length - 1 ? (
              <button
                onClick={() => setCurrentStep(prev => Math.min(steps.length - 1, prev + 1))}
                className="px-4 py-2 rounded-lg bg-gov-600 hover:bg-gov-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md transition-all"
              >
                <span>Next Stage</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={onClose}
                className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md transition-all"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Complete Demonstration</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

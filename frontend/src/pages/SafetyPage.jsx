import React from 'react';
import { HelpCircle, AlertTriangle, PhoneCall, ShieldCheck, HeartPulse } from 'lucide-react';

export const SafetyPage = () => {
  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="p-1.5 rounded-lg bg-emerald-100 text-emerald-800">
            <HelpCircle className="w-4 h-4" />
          </span>
          <span className="text-xs font-mono font-bold text-emerald-800 uppercase tracking-wider">
            CITIZEN ROAD SAFETY
          </span>
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Pothole Hazard Safety & Emergency Helplines
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Critical precautions for two-wheeler commuters, monsoon driving protocols, and 24/7 municipal emergency contacts
        </p>
      </div>

      {/* Emergency Contact Strip */}
      <div className="p-5 rounded-2xl bg-red-50 border border-red-200 text-red-900 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div>
          <span className="font-bold text-sm block">24/7 Emergency Pothole Hazard Helpline</span>
          <p className="text-red-700 text-[11px] mt-0.5">
            For critical water-filled craters or accidents requiring rapid traffic marshals:
          </p>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="tel:1073"
            className="px-4 py-2 rounded-xl bg-red-600 text-white font-black text-sm flex items-center gap-2 shadow-md hover:bg-red-700 transition-colors"
          >
            <PhoneCall className="w-4 h-4" />
            <span>Dial 1073 (NHAI)</span>
          </a>
          <a
            href="tel:1800110093"
            className="px-4 py-2 rounded-xl bg-white border border-red-300 text-red-700 font-bold text-xs hover:bg-red-100/60 transition-colors"
          >
            PWD Toll-Free: 1800-11-0093
          </a>
        </div>
      </div>

      {/* Road Safety Guidelines Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-2">
          <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            Two-Wheeler Monsoon Advisory
          </h4>
          <p className="text-slate-600 leading-relaxed">
            Never attempt to ride through standing water puddles of unknown depth. Hidden potholes beneath murky rainwater are the primary cause of two-wheeler rim damage and lost steering control.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-2">
          <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-gov-800" />
            Maintaining Safe Following Distance
          </h4>
          <p className="text-slate-600 leading-relaxed">
            Maintain a minimum of 3 vehicle lengths behind large buses and trucks. Heavy commercial vehicles easily straddle deep craters, giving trailing vehicles virtually zero reaction time.
          </p>
        </div>
      </div>
    </div>
  );
};

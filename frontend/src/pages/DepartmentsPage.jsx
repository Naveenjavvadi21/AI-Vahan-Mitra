import React, { useState } from 'react';
import { Building2, Users, MapPin, CheckCircle2, Plus } from 'lucide-react';

export const DepartmentsPage = () => {
  const departments = [
    {
      id: "DEP-PWD-01",
      name: "Public Works Department (PWD) Division 1",
      jurisdiction: "Central & South Arterial Corridors (Ring Road, Mathura Rd)",
      head: "Superintending Engineer A. K. Gupta",
      contact: "pwd-div1@delhi.gov.in",
      active_teams: 6,
      allocated_budget: "₹1.45 Cr",
      resolved_damages: 142
    },
    {
      id: "DEP-NHAI-02",
      name: "National Highways Authority of India (NHAI)",
      jurisdiction: "NH-48 Expressway & Western Peripheral Bypass",
      head: "Project Director S. Raman",
      contact: "nhai-zone4@nhai.gov.in",
      active_teams: 4,
      allocated_budget: "₹2.80 Cr",
      resolved_damages: 98
    },
    {
      id: "DEP-MCD-03",
      name: "Municipal Corporation Road Maintenance",
      jurisdiction: "Colony Roads, Sector Streets & Storm Drain Culverts",
      head: "Executive Engineer R. Tyagi",
      contact: "roads@mcd.gov.in",
      active_teams: 8,
      allocated_budget: "₹95 Lakh",
      resolved_damages: 215
    },
    {
      id: "DEP-DTC-04",
      name: "State Transport Corporation Fleet Monitoring",
      jurisdiction: "Patrol Bus Sensor Kits & Telemetry Operations",
      head: "Fleet Director Vikram Dev",
      contact: "telemetry@dtc.gov.in",
      active_teams: 3,
      allocated_budget: "₹45 Lakh",
      resolved_damages: 84
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="p-1.5 rounded-lg bg-gov-100 text-gov-800">
            <Building2 className="w-4 h-4" />
          </span>
          <span className="text-xs font-mono font-bold text-gov-800 uppercase tracking-wider">
            GOVERNANCE HIERARCHY
          </span>
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Government Departments & Maintenance Divisions
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Designated road asset custodians, rapid response repair crews, and municipal jurisdiction zones
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {departments.map((dep) => (
          <div key={dep.id} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gov-100 text-gov-800 flex items-center justify-center font-bold">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900">{dep.name}</h4>
                  <span className="font-mono text-[10px] text-slate-400 font-bold">{dep.id}</span>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                Active Division
              </span>
            </div>

            <div className="space-y-1.5 text-slate-600">
              <p><strong>Jurisdiction:</strong> {dep.jurisdiction}</p>
              <p><strong>Division Head:</strong> {dep.head}</p>
              <p><strong>Email:</strong> {dep.contact}</p>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 grid grid-cols-3 gap-2 font-mono text-center">
              <div>
                <span className="text-[10px] text-slate-400 block uppercase">Teams</span>
                <span className="font-bold text-slate-800">{dep.active_teams} Crews</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block uppercase">Budget</span>
                <span className="font-bold text-gov-800">{dep.allocated_budget}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block uppercase">Repairs</span>
                <span className="font-bold text-emerald-700">{dep.resolved_damages}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

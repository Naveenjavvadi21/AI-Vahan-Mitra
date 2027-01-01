import React, { useState } from 'react';
import { api } from '../services/api';
import { Layers, DollarSign, Edit3, CheckCircle2, AlertCircle, Sparkles, TrendingUp, ArrowRight } from 'lucide-react';

export const BudgetPage = () => {
  const [rates, setRates] = useState([
    {
      code: "PWD-SOR-4.1.2",
      name: "Bituminous Concrete & DBM Patchwork (Deep Potholes)",
      unit: "sq.m",
      rate: 720.0,
      description: "Cutting edges to vertical face, tack coat @ 0.25 kg/sq.m, filling cavity with DBM and wearing course BC with vibratory roller compaction."
    },
    {
      code: "PWD-SOR-3.4.1",
      name: "Cold Mix Asphalt Emergency Patch (Rapid Monsoon Repair)",
      unit: "sq.m",
      rate: 540.0,
      description: "Ready-to-use modified cold mix bituminous patch for monsoon / wet-weather urgent pothole filling."
    },
    {
      code: "PWD-SOR-5.1.0",
      name: "Hot-Poured Rubberized Bitumen Crack Sealing",
      unit: "linear_m",
      rate: 185.0,
      description: "Compressed air cavity cleaning followed by elastomeric sealant application to prevent water infiltration."
    },
    {
      code: "PWD-SOR-2.2.0",
      name: "Cold Milling & Micro-Surfacing Overlay",
      unit: "sq.m",
      rate: 380.0,
      description: "Milling deteriorated asphalt surface up to 30mm depth followed by polymer-modified micro-surfacing."
    }
  ]);

  // Interactive calculator
  const [calcType, setCalcType] = useState('PWD-SOR-4.1.2');
  const [calcQuantity, setCalcQuantity] = useState(2.5);
  const [machineryCharge, setMachineryCharge] = useState(850);
  const [isConfirmed, setIsConfirmed] = useState(false);

  // AI Maintenance Budget Optimizer state
  const [optBudget, setOptBudget] = useState(20000);
  const [optResult, setOptResult] = useState(null);
  const [isOptimizing, setIsOptimizing] = useState(false);

  const handleRunOptimizer = async () => {
    setIsOptimizing(true);
    try {
      const res = await api.optimizeBudget(optBudget);
      setOptResult(res);
    } finally {
      setIsOptimizing(false);
    }
  };

  const selectedRate = rates.find(r => r.code === calcType) || rates[0];
  const baseCost = calcQuantity * selectedRate.rate;
  const safetyCess = baseCost * 0.05;
  const gst = (baseCost + machineryCharge + safetyCess) * 0.18;
  const totalEstimate = baseCost + machineryCharge + safetyCess + gst;

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="p-1.5 rounded-lg bg-gov-100 text-gov-800">
            <DollarSign className="w-4 h-4" />
          </span>
          <span className="text-xs font-mono font-bold text-gov-800 uppercase tracking-wider">
            GOVERNMENT SCHEDULE OF RATES (SOR)
          </span>
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Repair Cost Estimation & SOR Rate Catalog
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Standardized PWD & CPWD unit rates applied across all automated work-order budget calculations
        </p>
      </div>

      {/* Interactive SOR Calculator */}
      <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="font-bold text-sm text-slate-900">
            Interactive Road Repair Cost Estimator
          </h3>
          <span className="text-xs font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold">
            CPWD Standards Aligned
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Select SOR Item</label>
            <select
              value={calcType}
              onChange={(e) => { setCalcType(e.target.value); setIsConfirmed(false); }}
              className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold text-slate-800"
            >
              {rates.map(r => (
                <option key={r.code} value={r.code}>{r.name} ({r.code})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Estimated Quantity ({selectedRate.unit})
            </label>
            <input
              type="number"
              step="0.1"
              value={calcQuantity}
              onChange={(e) => { setCalcQuantity(parseFloat(e.target.value) || 0); setIsConfirmed(false); }}
              className="w-full p-2.5 rounded-xl border border-slate-300 font-bold font-mono text-slate-800"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Machinery & Mobilization Charge (₹)
            </label>
            <input
              type="number"
              value={machineryCharge}
              onChange={(e) => { setMachineryCharge(parseFloat(e.target.value) || 0); setIsConfirmed(false); }}
              className="w-full p-2.5 rounded-xl border border-slate-300 font-bold font-mono text-slate-800"
            />
          </div>
        </div>

        {/* Calculation Summary Box */}
        <div className="p-4 rounded-xl bg-slate-900 text-white font-mono text-xs space-y-2">
          <div className="flex justify-between">
            <span className="text-slate-400">Base Unit Rate:</span>
            <span>₹{selectedRate.rate} per {selectedRate.unit}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Material & Labour Subtotal:</span>
            <span>₹{baseCost.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Traffic Safety & Environmental Cess (5%):</span>
            <span>₹{safetyCess.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Statutory GST @ 18%:</span>
            <span>₹{gst.toFixed(2)}</span>
          </div>
          <div className="pt-2 border-t border-slate-800 flex justify-between text-sm font-black text-emerald-400">
            <span>Total Estimated Repair Cost:</span>
            <span>₹{totalEstimate.toFixed(2)}</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 italic">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Important: Official estimated budget. Authorized Executive Engineer may confirm final allocation.</span>
          </div>

          <button
            onClick={() => setIsConfirmed(true)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
              isConfirmed 
                ? 'bg-emerald-600 text-white' 
                : 'bg-gov-800 hover:bg-gov-900 text-white'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isConfirmed ? 'Final Amount Confirmed' : 'Confirm Allocation Amount'}</span>
          </button>
        </div>
      </div>

      {/* AI Corridor Maintenance Budget Optimizer */}
      <div className="p-6 bg-white rounded-2xl border border-blue-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <span>AI Corridor Maintenance Budget Optimizer</span>
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Maximizes network risk reduction per Rupee spent across open road damage reports
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-gov-800 bg-blue-50 px-3 py-1 rounded-lg border border-blue-200">
              Budget Cap: ₹{optBudget.toLocaleString('en-IN')}
            </span>
            <button
              type="button"
              onClick={handleRunOptimizer}
              disabled={isOptimizing}
              className="px-4 py-2 rounded-xl bg-gov-800 hover:bg-gov-900 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs"
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{isOptimizing ? 'Optimizing...' : 'Optimize Repair Queue'}</span>
            </button>
          </div>
        </div>

        <div className="space-y-1">
          <input
            type="range"
            min="3000"
            max="80000"
            step="1000"
            value={optBudget}
            onChange={(e) => setOptBudget(parseInt(e.target.value, 10))}
            className="w-full accent-gov-800"
          />
          <div className="flex justify-between text-[10px] font-mono text-slate-400">
            <span>₹3,000</span>
            <span>₹40,000</span>
            <span>₹80,000</span>
          </div>
        </div>

        {optResult && (
          <div className="space-y-3 pt-2 animate-in fade-in">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                <span className="text-[10px] font-bold text-emerald-700 uppercase block">Network Risk Reduced</span>
                <span className="text-lg font-black font-mono text-emerald-800">{optResult.risk_reduction_pct}%</span>
              </div>
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
                <span className="text-[10px] font-bold text-blue-700 uppercase block">Repairs Funded</span>
                <span className="text-lg font-black font-mono text-blue-800">{optResult.selected_count}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Allocated Spend</span>
                <span className="text-lg font-black font-mono text-slate-900">₹{optResult.allocated_spend.toLocaleString('en-IN')}</span>
              </div>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                <span className="text-[10px] font-bold text-amber-700 uppercase block">Deferred Queue</span>
                <span className="text-lg font-black font-mono text-amber-800">{optResult.deferred_count}</span>
              </div>
            </div>

            {optResult.selected_repairs?.length > 0 && (
              <div className="space-y-1.5 text-xs">
                <span className="font-bold text-slate-700 block">Recommended Execution Priority:</span>
                {optResult.selected_repairs.map((item, idx) => (
                  <div key={item.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-gov-800 text-white text-[10px] font-bold flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <div>
                        <span className="font-bold text-slate-900">{item.damage_type}</span>
                        <span className="text-slate-500"> • {item.location_name}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 font-mono">
                      <span className="text-[10px] px-2 py-0.5 rounded bg-red-100 text-red-800 font-bold">
                        Risk {item.risk_score}
                      </span>
                      <span className="font-bold text-slate-900">
                        ₹{Number(item.estimated_repair_cost || 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Catalog Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden text-xs">
        <div className="px-5 py-3.5 border-b border-slate-100 font-bold text-slate-900">
          Official Schedule of Rates (SOR) Catalog
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-bold bg-slate-50 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">Item Code</th>
                <th className="py-3 px-4">Work Description</th>
                <th className="py-3 px-4">Unit</th>
                <th className="py-3 px-4">Approved Unit Rate (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {rates.map(r => (
                <tr key={r.code} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-gov-800">{r.code}</td>
                  <td className="py-3 px-4">
                    <p className="font-bold text-slate-900">{r.name}</p>
                    <p className="text-slate-500 text-[11px] mt-0.5 leading-relaxed">{r.description}</p>
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-600">{r.unit}</td>
                  <td className="py-3 px-4 font-mono font-bold text-slate-900">₹{r.rate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

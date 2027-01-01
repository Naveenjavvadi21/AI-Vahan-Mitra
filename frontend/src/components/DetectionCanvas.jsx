import React, { useState } from 'react';
import { Eye, EyeOff, Sparkles, Box, ShieldAlert } from 'lucide-react';

export const DetectionCanvas = ({ 
  imageUrl = "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80",
  damageType = "Pothole",
  confidence = 0.94,
  severity = "Critical",
  areaSqm = 2.4,
  depthCm = 8.5,
  boundingBox = undefined,
  detected = true
}) => {
  const [showOverlay, setShowOverlay] = useState(true);

  // Normalized Bounding Box defaults (only when damage is detected)
  const bbox = !detected || boundingBox === null ? null : (boundingBox || {
    ymin: 0.32,
    xmin: 0.26,
    ymax: 0.72,
    xmax: 0.74,
    box_color: severity === 'Critical' ? '#ef4444' : severity === 'High' ? '#f97316' : '#eab308'
  });

  const topPct = bbox ? (bbox.ymin * 100).toFixed(1) + '%' : '0%';
  const leftPct = bbox ? (bbox.xmin * 100).toFixed(1) + '%' : '0%';
  const widthPct = bbox ? ((bbox.xmax - bbox.xmin) * 100).toFixed(1) + '%' : '0%';
  const heightPct = bbox ? ((bbox.ymax - bbox.ymin) * 100).toFixed(1) + '%' : '0%';

  return (
    <div className="relative rounded-xl overflow-hidden border border-slate-700 bg-slate-950 shadow-lg group">
      {/* Top Controls Overlay */}
      <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700 text-xs text-white">
          <Sparkles className="w-3.5 h-3.5 text-blue-400" />
          <span className="font-mono font-bold">YOLOv11-RoadDamage</span>
          <span className="text-slate-400">|</span>
          <span className="text-emerald-400 font-semibold">{Math.round(confidence * 100)}% Conf</span>
        </div>

        <button
          onClick={() => setShowOverlay(!showOverlay)}
          className="pointer-events-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 backdrop-blur-md text-xs font-semibold text-slate-200 border border-slate-700 transition-colors"
        >
          {showOverlay ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          <span>{showOverlay ? 'Hide AI Overlay' : 'Show AI Overlay'}</span>
        </button>
      </div>

      {/* Image Container */}
      <div className="relative w-full aspect-video sm:aspect-[16/10] max-h-[380px] bg-slate-900 flex items-center justify-center overflow-hidden">
        <img
          src={imageUrl}
          alt="Road Surface Scan"
          className="w-full h-full object-cover object-center"
        />

        {/* AI Bounding Box Overlay */}
        {showOverlay && bbox && (
          <div
            style={{
              top: topPct,
              left: leftPct,
              width: widthPct,
              height: heightPct,
              borderColor: bbox.box_color || '#ef4444'
            }}
            className="absolute border-2 border-dashed rounded-lg bg-red-500/15 pointer-events-none transition-all duration-300 animate-pulse-fast"
          >
            {/* Box Header Label */}
            <div 
              style={{ backgroundColor: bbox.box_color || '#ef4444' }}
              className="absolute -top-7 left-0 px-2 py-0.5 rounded text-[11px] font-bold text-white shadow-md flex items-center gap-1.5 whitespace-nowrap"
            >
              <Box className="w-3 h-3" />
              <span>{damageType} ({Math.round(confidence * 100)}%)</span>
            </div>

            {/* Corner Crosshairs */}
            <div className="absolute -top-1 -left-1 w-2.5 h-2.5 border-t-2 border-l-2 border-white" />
            <div className="absolute -top-1 -right-1 w-2.5 h-2.5 border-t-2 border-r-2 border-white" />
            <div className="absolute -bottom-1 -left-1 w-2.5 h-2.5 border-b-2 border-l-2 border-white" />
            <div className="absolute -bottom-1 -right-1 w-2.5 h-2.5 border-b-2 border-r-2 border-white" />
          </div>
        )}
      </div>

      {/* Bottom Metadata Ribbon */}
      <div className="p-3 bg-slate-900 border-t border-slate-800 grid grid-cols-3 gap-2 text-xs font-mono text-slate-300">
        <div>
          <span className="text-[10px] text-slate-500 block uppercase">Estimated Area</span>
          <span className="font-bold text-white">{areaSqm} sq.m</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-500 block uppercase">Cavity Depth</span>
          <span className="font-bold text-white">{depthCm} cm</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-500 block uppercase">Severity Tag</span>
          <span className={`font-bold ${
            severity === 'Critical' ? 'text-red-400' : severity === 'High' ? 'text-orange-400' : 'text-amber-400'
          }`}>
            {severity}
          </span>
        </div>
      </div>
    </div>
  );
};

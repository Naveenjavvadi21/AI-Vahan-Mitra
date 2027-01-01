import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import { 
  Filter, 
  Layers, 
  MapPin, 
  AlertTriangle, 
  CheckCircle, 
  Maximize2, 
  Activity, 
  ArrowRight,
  ExternalLink,
  Shield,
  Eye
} from 'lucide-react';

// Create custom colored Leaflet DivIcon
const createCustomIcon = (severity, status) => {
  const isRepaired = status === 'Repair Completed' || status === 'Verified & Closed';
  let color = '#ef4444'; // Critical
  let pulseClass = 'pulse-marker-critical';

  if (isRepaired) {
    color = '#10b981';
    pulseClass = '';
  } else if (severity === 'High') {
    color = '#f97316';
    pulseClass = 'pulse-marker-high';
  } else if (severity === 'Medium') {
    color = '#eab308';
    pulseClass = '';
  } else if (severity === 'Low') {
    color = '#10b981';
    pulseClass = '';
  }

  const html = `
    <div class="relative flex items-center justify-center">
      ${!isRepaired && (severity === 'Critical' || severity === 'High') ? `
        <span class="absolute w-8 h-8 rounded-full ${pulseClass}" style="background-color: ${color}; opacity: 0.35;"></span>
      ` : ''}
      <div style="background-color: ${color};" class="w-6 h-6 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-white text-[10px] font-bold">
        ${isRepaired ? '✓' : '!'}
      </div>
    </div>
  `;

  return L.divIcon({
    html: html,
    className: 'custom-gis-marker',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
};

// Component to handle map view updates
function MapUpdater({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

export const GISMap = ({ damages = [], onSelectDamage, initialSelectedId = null }) => {
  const [filterType, setFilterType] = useState('All');
  const [filterSeverity, setFilterSeverity] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [mapCenter, setMapCenter] = useState([28.5800, 77.2200]);
  const [zoomLevel, setZoomLevel] = useState(12);

  // Filter damages
  const filteredDamages = damages.filter(d => {
    if (filterType !== 'All' && d.damage_type !== filterType) return false;
    if (filterSeverity !== 'All' && d.severity !== filterSeverity) return false;
    if (filterStatus !== 'All' && d.status !== filterStatus) return false;
    return true;
  });

  return (
    <div className="relative w-full h-full min-h-[540px] rounded-xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100 flex flex-col">
      {/* Top Filter Bar */}
      <div className="absolute top-3 left-3 right-3 z-[1000] bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-xl shadow-lg border border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-gov-100 text-gov-800">
            <Filter className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            GIS Map Filters
          </span>
          <span className="text-xs text-slate-500 font-mono bg-slate-100 px-2 py-0.5 rounded-full">
            {filteredDamages.length} of {damages.length} locations
          </span>
        </div>

        {/* Filter dropdowns */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Damage Type */}
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-gov-600"
          >
            <option value="All">All Damage Types</option>
            <option value="Pothole">Potholes</option>
            <option value="Alligator Crack">Alligator Cracks</option>
            <option value="Transverse Crack">Transverse Cracks</option>
          </select>

          {/* Severity */}
          <select
            value={filterSeverity}
            onChange={(e) => setFilterSeverity(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-gov-600"
          >
            <option value="All">All Severities</option>
            <option value="Critical">🔴 Critical</option>
            <option value="High">🟠 High</option>
            <option value="Medium">🟡 Medium</option>
            <option value="Low">🟢 Low</option>
          </select>

          {/* Status */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-gov-600"
          >
            <option value="All">All Statuses</option>
            <option value="Verified">Verified</option>
            <option value="Work Order Created">Work Order Active</option>
            <option value="Repair Completed">Repaired & Verified</option>
          </select>

          {/* Reset button */}
          {(filterType !== 'All' || filterSeverity !== 'All' || filterStatus !== 'All') && (
            <button
              onClick={() => { setFilterType('All'); setFilterSeverity('All'); setFilterStatus('All'); }}
              className="text-xs text-gov-700 hover:text-gov-900 font-semibold px-2 py-1 underline"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Interactive Leaflet Map Canvas */}
      <div className="flex-1 w-full h-full min-h-[500px]">
        <MapContainer
          center={mapCenter}
          zoom={zoomLevel}
          scrollWheelZoom={true}
          style={{ width: '100%', height: '100%' }}
        >
          <MapUpdater center={mapCenter} zoom={zoomLevel} />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | Government GIS Layer'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Damage Markers */}
          {filteredDamages.map((damage) => {
            const icon = createCustomIcon(damage.severity, damage.status);
            const isCritical = damage.severity === 'Critical';

            return (
              <React.Fragment key={damage.id}>
                {isCritical && (
                  <Circle
                    center={[damage.latitude, damage.longitude]}
                    radius={350}
                    pathOptions={{ color: '#ef4444', fillColor: '#ef4444', fillOpacity: 0.12, weight: 1 }}
                  />
                )}
                <Marker position={[damage.latitude, damage.longitude]} icon={icon}>
                  <Popup className="custom-leaflet-popup">
                    <div className="p-2 max-w-[260px]">
                      <div className="flex items-center justify-between pb-1.5 border-b border-slate-200 mb-2">
                        <span className="font-bold text-xs text-slate-800 font-mono">{damage.id}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          damage.severity === 'Critical' ? 'bg-red-100 text-red-700' :
                          damage.severity === 'High' ? 'bg-orange-100 text-orange-700' :
                          damage.severity === 'Medium' ? 'bg-amber-100 text-amber-700' :
                          'bg-emerald-100 text-emerald-700'
                        }`}>
                          {damage.severity} Risk
                        </span>
                      </div>

                      <p className="font-semibold text-xs text-slate-900 leading-snug mb-1">
                        {damage.damage_type}
                      </p>
                      <p className="text-[11px] text-slate-500 leading-tight mb-2">
                        {damage.location_name}
                      </p>

                      <div className="grid grid-cols-2 gap-1.5 bg-slate-50 p-2 rounded-lg text-[11px] mb-2.5 font-mono">
                        <div>
                          <span className="text-[10px] text-slate-400 block">RISK SCORE</span>
                          <span className="font-bold text-slate-700">{damage.risk_score} / 100</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block">IMPACT SHOCK</span>
                          <span className="font-bold text-slate-700">{damage.accelerometer_gforce || 3.1}G</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block">EST. REPAIR</span>
                          <span className="font-bold text-gov-800">₹{damage.estimated_repair_cost?.toLocaleString() || '3,450'}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block">PATROL FLEET</span>
                          <span className="font-bold text-slate-700 truncate">{damage.vehicle_id || 'DL-01-EA'}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => onSelectDamage && onSelectDamage(damage)}
                        className="w-full py-1.5 px-3 bg-gov-800 hover:bg-gov-900 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Full Assessment</span>
                      </button>
                    </div>
                  </Popup>
                </Marker>
              </React.Fragment>
            );
          })}
        </MapContainer>
      </div>

      {/* Bottom Map Legend */}
      <div className="absolute bottom-4 left-4 z-[1000] bg-white/95 backdrop-blur-md px-3.5 py-2.5 rounded-xl shadow-lg border border-slate-200 text-xs">
        <div className="font-bold text-[10px] text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-gov-700" />
          Map Legend
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
            <span className="text-slate-700 font-medium text-[11px]">Critical Hazard</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-orange-500" />
            <span className="text-slate-700 font-medium text-[11px]">High Risk</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-amber-500" />
            <span className="text-slate-700 font-medium text-[11px]">Medium</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-emerald-500" />
            <span className="text-slate-700 font-medium text-[11px]">Repaired / Safe</span>
          </div>
        </div>
      </div>
    </div>
  );
};

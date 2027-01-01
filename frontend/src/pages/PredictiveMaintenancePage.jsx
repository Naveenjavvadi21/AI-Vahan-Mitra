import React, { useState, useEffect, useRef } from 'react';
import { api } from '../services/api';
import { AIConfigModal } from '../components/AIConfigModal';
import { 
  Sparkles, 
  Upload, 
  FolderUp,
  X, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  TrendingUp, 
  ShieldAlert, 
  DollarSign, 
  Briefcase, 
  MapPin, 
  FileText, 
  Activity, 
  Eye, 
  Trash2, 
  RefreshCw, 
  Layers, 
  Box, 
  Check, 
  Info,
  Calendar,
  AlertCircle,
  Search,
  ArrowRight,
  ShieldCheck,
  Settings,
  Download,
  Navigation,
  Cpu
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Legend 
} from 'recharts';

export const PredictiveMaintenancePage = ({ onCreateWorkOrder, onNavigate }) => {
  // File Upload State
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [fileSizeText, setFileSizeText] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef(null);

  // Optional Context Inputs
  const [locationName, setLocationName] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [trafficDensity, setTrafficDensity] = useState('Urban Arterial');
  const [weatherCondition, setWeatherCondition] = useState('Dry');
  const [avgImpactG, setAvgImpactG] = useState('');
  const [showLocationInput, setShowLocationInput] = useState(false);

  // AI Engine Config State
  const [aiStatus, setAiStatus] = useState(null);
  const [isAIConfigOpen, setIsAIConfigOpen] = useState(false);

  // Analysis & Loading State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [predictionResult, setPredictionResult] = useState(null);

  // Prediction History & KPIs
  const [history, setHistory] = useState([]);
  const [kpis, setKpis] = useState(null);
  const [selectedHistoryItem, setSelectedHistoryItem] = useState(null);

  // Load History & KPIs
  const loadData = async () => {
    try {
      const [histRes, kpiRes, aiCfg] = await Promise.all([
        api.getPredictionHistory(),
        api.getPredictionKPIs(),
        api.getAIConfig()
      ]);
      if (histRes?.history) setHistory(histRes.history);
      if (kpiRes) setKpis(kpiRes);
      if (aiCfg) setAiStatus(aiCfg);
    } catch (err) {
      console.warn('Failed to load predictive data:', err);
    }
  };

  const handleAutoDetectGPS = () => {
    if (!navigator.geolocation) {
      setUploadError('Browser geolocation is not supported.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(5);
        const lon = pos.coords.longitude.toFixed(5);
        setLatitude(lat);
        setLongitude(lon);
        if (!locationName) {
          setLocationName(`GPS Corridor [${lat}, ${lon}]`);
        }
      },
      () => {
        setUploadError('Unable to retrieve GPS coordinates. Please enter location manually.');
      }
    );
  };

  const handleDownloadReport = (pred) => {
    const reportText = [
      'AI VAHANA MITRA - ROAD CONDITION & PREDICTIVE MAINTENANCE REPORT',
      '==================================================================',
      `Prediction ID   : ${pred.predictionId}`,
      `Date & Time     : ${pred.createdAt}`,
      `AI Engine Used  : ${pred.aiProvider || pred.modelArchitecture || 'Vision AI'}`,
      `Source Image    : ${pred.fileName}`,
      `Location        : ${pred.locationName || 'N/A'}`,
      `Damage Detected : ${pred.damageType}`,
      `Severity        : ${pred.severity}`,
      `Confidence      : ${pred.confidencePct}`,
      `Risk Score      : ${pred.riskScore} / 100 (${pred.riskLevel})`,
      `Est. Dimensions : ${pred.estimatedAreaSqm ?? '-'} sq.m | Depth: ${pred.estimatedDepthCm ?? '-'} cm`,
      `PWD SOR Item    : ${pred.sorItemCode || 'N/A'} - ${pred.sorItemName || ''}`,
      `Repair Cost Est : ₹${(pred.estimatedCost || 0).toLocaleString('en-IN')}`,
      `90d Delay Cost  : ₹${(pred.projectedDelayedCost90d || pred.estimatedCost || 0).toLocaleString('en-IN')}`,
      '',
      `Current Condition      : ${pred.currentCondition}`,
      `Deterioration Forecast : ${pred.deteriorationTimeline}`,
      `Recommended Action     : ${pred.recommendation}`,
    ].join('\n');

    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${pred.predictionId || 'road_prediction'}_report.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Validation Rules
  const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

  const validateAndSetFile = (file) => {
    setUploadError('');
    if (!file) {
      setUploadError('Please upload a road image first.');
      return;
    }

    const fileType = file.type?.toLowerCase() || '';
    const fileExt = file.name?.split('.').pop()?.toLowerCase() || '';
    const isAllowedExt = ['jpg', 'jpeg', 'png', 'webp'].includes(fileExt);

    if (!ALLOWED_TYPES.includes(fileType) && !isAllowedExt) {
      setUploadError('Please upload JPG, JPEG, PNG or WEBP image.');
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setUploadError('Image size must be less than 10 MB.');
      return;
    }

    setSelectedFile(file);
    const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
    const sizeInKB = Math.round(file.size / 1024);
    setFileSizeText(file.size >= 1024 * 1024 ? `${sizeInMB} MB` : `${sizeInKB} KB`);

    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewUrl(e.target.result);
    };
    reader.readAsDataURL(file);
    setPredictionResult(null);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      validateAndSetFile(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      validateAndSetFile(file);
    }
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setFileSizeText('');
    setUploadError('');
    setPredictionResult(null);
    setIsAnalyzing(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleAnalyzeAnother = () => {
    handleRemoveImage();
    setTimeout(() => {
      fileInputRef.current?.click();
    }, 150);
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setUploadError('Please upload a road image first.');
      return;
    }

    setIsAnalyzing(true);
    setUploadError('');
    setLoadingProgress(15);
    setLoadingText('Analyzing road condition…');

    // Loading stages sequence
    const t1 = setTimeout(() => {
      setLoadingProgress(45);
      setLoadingText('Detecting road damage…');
    }, 500);

    const t2 = setTimeout(() => {
      setLoadingProgress(75);
      setLoadingText('Calculating deterioration risk…');
    }, 1100);

    try {
      const formData = new FormData();
      formData.append('image', selectedFile);
      if (locationName) formData.append('location_name', locationName);
      if (latitude) formData.append('latitude', latitude);
      if (longitude) formData.append('longitude', longitude);
      if (trafficDensity) formData.append('traffic_density', trafficDensity);
      if (weatherCondition) formData.append('weather_condition', weatherCondition);
      if (avgImpactG) formData.append('avg_impact_g', avgImpactG);

      const response = await api.predictRoadCondition(formData);

      clearTimeout(t1);
      clearTimeout(t2);

      setLoadingProgress(100);
      setLoadingText('Prediction completed.');

      await new Promise(r => setTimeout(r, 450));

      const pred = response.prediction || response;
      if (pred && (pred.damageType || pred.predictionId)) {
        setPredictionResult(pred);
        loadData(); // Refresh history and KPI metrics
      } else {
        setUploadError('Unable to analyze this image. Please upload another road image.');
      }
    } catch (err) {
      clearTimeout(t1);
      clearTimeout(t2);
      console.error(err);
      if (err.message && err.message.includes('400')) {
        setUploadError('Please upload JPG, JPEG, PNG or WEBP image.');
      } else if (err.message && err.message.includes('500')) {
        setUploadError('Unable to analyze this image. Please upload another road image.');
      } else {
        setUploadError(err.message || 'Prediction service unavailable. Please try again.');
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDeleteHistory = async (predId, e) => {
    e.stopPropagation();
    if (!window.confirm(`Delete prediction ${predId}?`)) return;
    try {
      await api.deletePrediction(predId);
      setHistory(prev => prev.filter(h => h.predictionId !== predId));
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateWorkOrderFromPrediction = (pred) => {
    if (onCreateWorkOrder) {
      onCreateWorkOrder({
        id: pred.predictionId,
        damage_type: pred.damageType,
        location_name: pred.locationName || locationName || 'Corridor under Preventive Maintenance Watch',
        severity: pred.severity,
        risk_score: pred.riskScore,
        estimated_repair_cost: pred.estimatedCost || 2850.0,
        priority: pred.suggestedPriority || (pred.riskLevel === 'Critical' ? 'Critical' : 'High'),
        description: `[Preventive Maintenance Order] ${pred.recommendation || 'Pavement stabilization recommended'}. Future Deterioration Risk: ${pred.futureDeteriorationRisk || 'High'}.`
      });
    }
  };

  // Helper colors
  const getRiskBadgeColor = (level) => {
    const l = (level || '').toUpperCase();
    if (l === 'CRITICAL') return 'bg-red-100 text-red-800 border-red-300';
    if (l === 'HIGH') return 'bg-orange-100 text-orange-800 border-orange-300';
    if (l === 'MODERATE') return 'bg-amber-100 text-amber-800 border-amber-300';
    return 'bg-emerald-100 text-emerald-800 border-emerald-300';
  };

  const getRiskScoreColor = (score) => {
    if (score >= 76) return 'text-red-600';
    if (score >= 51) return 'text-orange-600';
    if (score >= 26) return 'text-amber-600';
    return 'text-emerald-600';
  };

  const getRiskProgressBg = (score) => {
    if (score >= 76) return 'bg-red-600';
    if (score >= 51) return 'bg-orange-500';
    if (score >= 26) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* ========================================================================= */}
      {/* 1. PAGE HEADER */}
      {/* ========================================================================= */}
      <div className="text-center max-w-3xl mx-auto space-y-2 pt-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold tracking-wider uppercase mb-1">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>AI Pavement Deterioration Intelligence</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Predictive Road Maintenance
        </h1>
        <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
          Upload a road image to analyze road damage and predict deterioration risk.
        </p>

        {/* Active AI Engine Status Pill + Config Trigger */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
            aiStatus?.cloud_ai_enabled
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-slate-100 text-slate-700 border-slate-200'
          }`}>
            <Cpu className="w-3.5 h-3.5" />
            <span>Engine: {aiStatus?.active_provider_label || 'Loading AI Engine...'}</span>
          </div>
          <button
            type="button"
            onClick={() => setIsAIConfigOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white hover:bg-slate-50 text-gov-800 border border-slate-300 shadow-xs transition-colors"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Configure AI API Key</span>
          </button>
        </div>
      </div>

      {/* Hidden Native File Input */}
      <input
        ref={fileInputRef}
        id="road-image-file-input"
        type="file"
        accept="image/png,image/jpeg,image/jpg,image/webp"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* ========================================================================= */}
      {/* 2. MAIN UPLOAD / SELECTED / RESULT WORKFLOW CARD */}
      {/* ========================================================================= */}
      <div className="w-full max-w-3xl mx-auto">
        {/* Error Notification Alert */}
        {uploadError && (
          <div className="mb-4 p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-700 font-semibold flex items-center justify-between gap-3 shadow-xs animate-in fade-in">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-600" />
              <span>{uploadError}</span>
            </div>
            <button
              onClick={() => setUploadError('')}
              className="text-red-400 hover:text-red-600 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* STATE A: NO IMAGE SELECTED -> PROMINENT CENTERED UPLOAD CARD */}
        {!selectedFile && !predictionResult && (
          <div className="space-y-4">
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`
                p-10 sm:p-14 rounded-3xl border-2 border-dashed transition-all text-center flex flex-col items-center justify-center space-y-4 cursor-pointer select-none
                ${isDragging 
                  ? 'border-blue-600 bg-blue-50/80 scale-[0.99] shadow-lg' 
                  : 'border-slate-300 bg-white hover:border-gov-600 hover:bg-slate-50/80 shadow-md hover:shadow-xl'}
              `}
            >
              <div className="w-20 h-20 rounded-3xl bg-blue-50 text-gov-800 flex items-center justify-center shadow-md border border-blue-100 group-hover:scale-105 transition-transform">
                <FolderUp className="w-10 h-10 text-gov-700" />
              </div>

              <div className="space-y-1">
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center justify-center gap-2">
                  <span>📁 Upload Road Image</span>
                </h3>
                <p className="text-sm font-bold text-gov-800">
                  Click to browse from your computer
                </p>
                <p className="text-xs text-slate-500 font-medium">
                  Drag & Drop your road image here
                </p>
              </div>

              {/* Prominent Upload Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="mt-2 px-7 py-3.5 rounded-2xl bg-gov-800 hover:bg-gov-900 text-white font-bold text-sm shadow-lg shadow-gov-800/25 transition-all flex items-center gap-2.5 hover:scale-[1.03] active:scale-[0.98]"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Road Image</span>
              </button>

              <div className="pt-2 text-[11px] text-slate-400 font-medium flex items-center gap-2">
                <span>Accepted formats: JPG, JPEG, PNG, WEBP</span>
                <span>•</span>
                <span>Max 10 MB</span>
              </div>
            </div>

            {/* Bottom Status & Disabled Analyze Button */}
            <div className="text-center pt-2 space-y-3">
              <p className="text-xs font-semibold text-slate-400 tracking-wide">
                No image selected
              </p>
              <button
                type="button"
                disabled
                className="px-8 py-3.5 rounded-2xl bg-slate-200 text-slate-400 font-bold text-sm cursor-not-allowed flex items-center gap-2 mx-auto shadow-inner"
              >
                <Search className="w-4 h-4" />
                <span>Analyze & Predict</span>
              </button>
            </div>
          </div>
        )}

        {/* STATE B: IMAGE SELECTED (PREVIEW) -> BEFORE ANALYSIS */}
        {selectedFile && !predictionResult && !isAnalyzing && (
          <div className="rounded-3xl bg-white border border-slate-200 shadow-xl overflow-hidden p-6 sm:p-8 space-y-6 animate-in fade-in">
            <div className="text-center space-y-1 pb-3 border-b border-slate-100">
              <span className="text-[11px] font-bold text-gov-700 uppercase tracking-widest block font-mono">
                SELECTED ROAD IMAGE
              </span>
              <h3 className="text-lg font-bold text-slate-900">
                Pavement Imagery Ready for Prediction
              </h3>
            </div>

            {/* Centered Image Preview Box */}
            <div className="relative max-w-lg mx-auto rounded-2xl overflow-hidden border-2 border-slate-200 bg-slate-950 shadow-inner group">
              <img
                src={previewUrl}
                alt="Selected Road Preview"
                className="w-full max-h-80 object-contain mx-auto"
              />
              <div className="absolute bottom-2 left-2 px-3 py-1 rounded-lg bg-slate-900/80 backdrop-blur-xs text-white text-[11px] font-mono">
                {fileSizeText}
              </div>
            </div>

            {/* File Metadata Details */}
            <div className="text-center space-y-1">
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                Selected Image:
              </p>
              <p className="text-base font-bold text-slate-800 font-mono break-all">
                {selectedFile.name}
              </p>
              <p className="text-xs text-slate-500 font-semibold">
                Size: <span className="text-slate-800">{fileSizeText}</span>
              </p>
            </div>

            {/* Optional Location & Telemetry Context Toggle */}
            <div className="max-w-lg mx-auto">
              {!showLocationInput ? (
                <button
                  type="button"
                  onClick={() => setShowLocationInput(true)}
                  className="text-xs text-gov-700 hover:text-gov-900 font-semibold flex items-center justify-center gap-1 mx-auto underline underline-offset-2"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>+ Add Corridor GPS, Traffic, Weather & IMU Context (Optional)</span>
                </button>
              ) : (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-slate-700">Corridor & Telemetry Context</label>
                    <button
                      type="button"
                      onClick={() => setShowLocationInput(false)}
                      className="text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={locationName}
                      onChange={(e) => setLocationName(e.target.value)}
                      placeholder="e.g. NH-48 Express Corridor KM 14"
                      className="flex-1 px-3 py-2 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-gov-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAutoDetectGPS}
                      className="px-3 py-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 font-bold flex items-center gap-1 shrink-0"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Auto GPS</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 block mb-1">Traffic Load</span>
                      <select
                        value={trafficDensity}
                        onChange={(e) => setTrafficDensity(e.target.value)}
                        className="w-full p-2 rounded-lg border border-slate-300 bg-white font-semibold"
                      >
                        <option value="Light Residential">Light Residential</option>
                        <option value="Urban Arterial">Urban Arterial</option>
                        <option value="Heavy Commercial / Highway">Heavy Highway</option>
                      </select>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 block mb-1">Weather / Season</span>
                      <select
                        value={weatherCondition}
                        onChange={(e) => setWeatherCondition(e.target.value)}
                        className="w-full p-2 rounded-lg border border-slate-300 bg-white font-semibold"
                      >
                        <option value="Dry">Dry Pavement</option>
                        <option value="Monsoon / Wet">Monsoon / Wet</option>
                      </select>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 block mb-1">IMU Shock (G)</span>
                      <input
                        type="number"
                        step="0.1"
                        min="0.5"
                        max="6.0"
                        value={avgImpactG}
                        onChange={(e) => setAvgImpactG(e.target.value)}
                        placeholder="Auto (e.g. 3.1)"
                        className="w-full p-2 rounded-lg border border-slate-300 bg-white font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons: Change Image & Remove Image */}
            <div className="flex items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-300 transition-colors flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Change Image</span>
              </button>
              <button
                type="button"
                onClick={handleRemoveImage}
                className="px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold border border-red-200 transition-colors flex items-center gap-1.5"
              >
                <X className="w-3.5 h-3.5" />
                <span>Remove Image</span>
              </button>
            </div>

            {/* Prominent Analyze & Predict Button */}
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={handleAnalyze}
                className="w-full sm:w-auto px-10 py-4 rounded-2xl bg-gradient-to-r from-gov-800 via-blue-800 to-indigo-900 hover:from-gov-900 hover:to-indigo-950 text-white font-black text-base shadow-xl shadow-gov-800/25 transition-all flex items-center justify-center gap-2.5 mx-auto hover:scale-[1.02] active:scale-[0.98]"
              >
                <Search className="w-5 h-5" />
                <span>🔍 Analyze & Predict</span>
              </button>
            </div>
          </div>
        )}

        {/* STATE C: ANALYZING / LOADING ANIMATION */}
        {isAnalyzing && (
          <div className="p-10 sm:p-14 rounded-3xl bg-white border border-slate-200 shadow-xl text-center space-y-6 animate-in fade-in">
            <div className="w-20 h-20 mx-auto rounded-3xl bg-blue-50 text-gov-800 flex items-center justify-center shadow-lg border border-blue-100 relative">
              <div className="w-12 h-12 rounded-full border-4 border-gov-800 border-t-transparent animate-spin" />
              <Sparkles className="w-6 h-6 text-blue-600 absolute" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-black text-slate-900 tracking-tight">
                AI Pavement Intelligence Running
              </h3>
              <p className="text-sm font-bold text-gov-800 font-mono animate-pulse">
                “{loadingText}”
              </p>
            </div>

            {/* Step-by-step progress bar */}
            <div className="max-w-md mx-auto space-y-2">
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                <div 
                  className="h-full bg-gradient-to-r from-gov-700 via-blue-600 to-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${loadingProgress}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-slate-400 font-medium">
                <span>Upload & Ingest</span>
                <span>YOLOv11 Detection</span>
                <span>Risk Forecast</span>
              </div>
            </div>
          </div>
        )}

        {/* STATE D: PREDICTION RESULT CARD */}
        {predictionResult && !isAnalyzing && (
          <div className="rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in space-y-0">
            {/* Card Header */}
            <div className="p-6 bg-gradient-to-r from-slate-900 via-gov-950 to-indigo-950 text-white flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-mono font-bold tracking-wider text-blue-300 uppercase block">
                  AI PREDICTION RESULT • {predictionResult.predictionId}
                </span>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight mt-0.5">
                  AI Road Condition Prediction
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAnalyzeAnother}
                  className="px-4 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-white text-xs font-bold border border-slate-700 transition-colors flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Analyze Another Image</span>
                </button>
              </div>
            </div>

            {/* Card Body: Two-Column Diagnostics */}
            <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column: Image with YOLO Detection Overlay */}
              <div className="lg:col-span-5 space-y-4">
                <div className="relative rounded-2xl overflow-hidden border-2 border-slate-200 bg-slate-950 shadow-md">
                  <img
                    src={predictionResult.imageUrl || previewUrl}
                    alt="Road Distress Analysis"
                    className="w-full max-h-80 object-contain mx-auto"
                  />

                  {/* Bounding Box Overlay if coordinates present */}
                  {predictionResult.boundingBox && (
                    <div
                      className="absolute border-2 rounded pointer-events-none transition-all"
                      style={{
                        top: `${predictionResult.boundingBox.ymin * 100}%`,
                        left: `${predictionResult.boundingBox.xmin * 100}%`,
                        height: `${(predictionResult.boundingBox.ymax - predictionResult.boundingBox.ymin) * 100}%`,
                        width: `${(predictionResult.boundingBox.xmax - predictionResult.boundingBox.xmin) * 100}%`,
                        borderColor: predictionResult.boundingBox.box_color || '#ef4444',
                        backgroundColor: `${predictionResult.boundingBox.box_color || '#ef4444'}20`
                      }}
                    >
                      <span 
                        className="absolute -top-6 left-0 px-2 py-0.5 rounded text-[10px] font-bold text-white font-mono shadow"
                        style={{ backgroundColor: predictionResult.boundingBox.box_color || '#ef4444' }}
                      >
                        {predictionResult.damageType} ({predictionResult.confidencePct || `${Math.round(predictionResult.confidence * 100)}%`})
                      </span>
                    </div>
                  )}
                </div>

                {/* Image metadata */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">Source:</span>
                    <span className="font-mono font-bold text-slate-800">{predictionResult.fileName || selectedFile?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">AI Engine:</span>
                    <span className="font-semibold text-blue-700">{predictionResult.aiProvider || predictionResult.modelArchitecture}</span>
                  </div>
                  {predictionResult.locationName && (
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-medium">Corridor:</span>
                      <span className="font-semibold text-slate-800">{predictionResult.locationName}</span>
                    </div>
                  )}
                </div>

                {predictionResult.isRoadSurface === false && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-semibold flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>Notice: The uploaded image may not show a road pavement surface. Please verify framing.</span>
                  </div>
                )}

                {predictionResult.currentCondition && (
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-0.5">Visual AI Observation</span>
                    <p className="text-slate-700 font-medium leading-relaxed">{predictionResult.currentCondition}</p>
                  </div>
                )}
              </div>

              {/* Right Column: AI Predictions & Recommendations */}
              <div className="lg:col-span-7 space-y-5">
                {/* 1. Core Detection Metrics Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Damage Detected:
                    </span>
                    <span className="text-base font-black text-slate-900 block mt-0.5">
                      {predictionResult.damageType}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Confidence:
                    </span>
                    <span className="text-base font-black text-blue-700 block mt-0.5">
                      {predictionResult.confidencePct || `${Math.round(predictionResult.confidence * 100)}%`}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Current Severity:
                    </span>
                    <span className="text-base font-black text-slate-900 block mt-0.5">
                      {predictionResult.severity}
                    </span>
                  </div>
                </div>

                {/* 2. Visual Risk Score Indicator & Progress Gauge */}
                <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-50 to-blue-50/50 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Composite Risk Score
                      </span>
                      <div className="flex items-baseline gap-2 mt-0.5">
                        <span className={`text-3xl font-black font-mono ${getRiskScoreColor(predictionResult.riskScore)}`}>
                          {predictionResult.riskScore}
                        </span>
                        <span className="text-xs text-slate-400 font-bold">/ 100</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Risk Level
                      </span>
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider mt-0.5 border ${getRiskBadgeColor(predictionResult.riskLevel)}`}>
                        {predictionResult.riskLevel}
                      </span>
                    </div>
                  </div>

                  {/* 0-100 Visual Progress Bar */}
                  <div className="space-y-1.5 pt-1">
                    <div className="w-full h-3.5 bg-slate-200 rounded-full overflow-hidden p-0.5 border border-slate-300/80">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${getRiskProgressBg(predictionResult.riskScore)}`}
                        style={{ width: `${Math.min(100, Math.max(5, predictionResult.riskScore))}%` }}
                      />
                    </div>
                    {/* Scale labels */}
                    <div className="flex justify-between text-[9px] font-bold text-slate-400 uppercase tracking-wider px-0.5">
                      <span className="text-emerald-600">0–25 LOW</span>
                      <span className="text-amber-600">26–50 MODERATE</span>
                      <span className="text-orange-600">51–75 HIGH</span>
                      <span className="text-red-600">76–100 CRITICAL</span>
                    </div>
                  </div>
                </div>

                {/* 3. Future Deterioration & Recommendation Cards */}
                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-1">
                    <div className="flex items-center gap-1.5 text-amber-800 text-xs font-bold uppercase">
                      <AlertTriangle className="w-4 h-4" />
                      <span>Future Deterioration Risk: <strong className="font-black text-amber-900">{predictionResult.futureDeteriorationRisk || predictionResult.riskLevel}</strong></span>
                    </div>
                    <p className="text-xs text-amber-950 font-medium leading-relaxed">
                      {predictionResult.deteriorationTimeline}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-1">
                    <div className="flex items-center gap-1.5 text-blue-800 text-xs font-bold uppercase">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Recommended Action:</span>
                    </div>
                    <p className="text-xs text-blue-950 font-semibold leading-relaxed">
                      {predictionResult.recommendation}
                    </p>
                    {predictionResult.estimatedCost && (
                      <p className="text-xs text-slate-600 pt-1 font-medium">
                        Estimated Preventive Repair Cost (PWD SOR): <strong className="font-mono text-slate-900 font-bold">₹{predictionResult.estimatedCost.toLocaleString('en-IN')}</strong>
                      </p>
                    )}
                  </div>
                </div>

                {/* 3.5. Multi-Horizon Deterioration Forecast */}
                {predictionResult.forecastHorizon && predictionResult.forecastHorizon.length > 0 && (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800 flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4 text-gov-700" />
                        <span>90-Day Deterioration & Cost Escalation Forecast</span>
                      </span>
                      {predictionResult.preventiveSavings90d > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                          Save ₹{predictionResult.preventiveSavings90d.toLocaleString('en-IN')} by fixing now
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-4 gap-2 text-center">
                      {predictionResult.forecastHorizon.map((pt) => (
                        <div key={pt.horizon} className="p-2 rounded-xl bg-white border border-slate-200">
                          <span className="text-[10px] font-bold text-slate-400 block">{pt.horizon}</span>
                          <span className={`text-sm font-black font-mono ${getRiskScoreColor(pt.risk)}`}>
                            {pt.risk}/100
                          </span>
                          <span className="text-[10px] text-slate-600 font-mono block">
                            ₹{Number(pt.projected_cost || 0).toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 4. Action Buttons */}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => handleCreateWorkOrderFromPrediction(predictionResult)}
                    className="flex-1 px-5 py-3.5 rounded-2xl bg-gov-800 hover:bg-gov-900 text-white font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <Briefcase className="w-4 h-4" />
                    <span>Create Preventive Work Order</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadReport(predictionResult)}
                    className="px-4 py-3.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs sm:text-sm border border-emerald-200 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-4 h-4" />
                    <span>Report</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleAnalyzeAnother}
                    className="px-4 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm border border-slate-300 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>New Scan</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* 3. EXECUTIVE KPI METRICS CARDS */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 pt-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Predictions</span>
          <span className="text-2xl font-black text-slate-900 font-mono mt-1 block">
            {kpis?.total_predictions ?? history.length}
          </span>
          <span className="text-[10px] text-slate-500">Analyzed Scans</span>
        </div>

        <div className="p-4 rounded-2xl bg-red-50/70 border border-red-200 shadow-xs">
          <span className="text-[10px] font-bold text-red-600 uppercase tracking-wider block">Critical Roads</span>
          <span className="text-2xl font-black text-red-700 font-mono mt-1 block">
            {kpis?.critical_roads ?? history.filter(h => h.riskLevel === 'Critical').length}
          </span>
          <span className="text-[10px] text-red-600 font-medium">Immediate Action</span>
        </div>

        <div className="p-4 rounded-2xl bg-orange-50/70 border border-orange-200 shadow-xs">
          <span className="text-[10px] font-bold text-orange-600 uppercase tracking-wider block">High-Risk Roads</span>
          <span className="text-2xl font-black text-orange-700 font-mono mt-1 block">
            {kpis?.high_risk_roads ?? history.filter(h => h.riskLevel === 'High').length}
          </span>
          <span className="text-[10px] text-orange-600 font-medium">Preventive Watch</span>
        </div>

        <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 shadow-xs">
          <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block">Preventive Recommended</span>
          <span className="text-2xl font-black text-blue-700 font-mono mt-1 block">
            {kpis?.preventive_repairs_recommended ?? history.filter(h => h.riskScore >= 51).length}
          </span>
          <span className="text-[10px] text-blue-600 font-medium">Cost-Saving Actions</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 text-white shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Average Risk Score</span>
          <span className="text-2xl font-black text-amber-400 font-mono mt-1 block">
            {kpis?.average_risk_score ?? 68.5} <span className="text-xs text-slate-400 font-normal">/ 100</span>
          </span>
          <span className="text-[10px] text-slate-400">Network Condition</span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. PREDICTIVE VISUAL ANALYTICS CHARTS */}
      {/* ========================================================================= */}
      {kpis?.charts && (
        <div className="space-y-6 pt-2">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart 1: Risk Level Distribution */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Network Risk Level Breakdown
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Road scan distribution by composite predictive risk severity
                  </p>
                </div>
                <span className="p-2 rounded-xl bg-slate-100 text-slate-600">
                  <TrendingUp className="w-4 h-4" />
                </span>
              </div>

              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={kpis.charts.risk_distribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={4}
                    >
                      {kpis.charts.risk_distribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Preventive vs Reactive Cost Savings */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Preventive Savings vs. Reactive Repair Cost
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Estimated financial savings by early crack micro-surfacing
                  </p>
                </div>
                <span className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                  <DollarSign className="w-4 h-4" />
                </span>
              </div>

              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={kpis.charts.preventive_vs_reactive}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(val) => `₹${val.toLocaleString('en-IN')}`} />
                    <Legend />
                    <Bar dataKey="preventive_savings" name="Preventive Savings (₹)" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="reactive_cost" name="Reactive Pothole Repair (₹)" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. PREDICTION HISTORY LOG TABLE */}
      {/* ========================================================================= */}
      <section className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-gov-800" />
              <span>Prediction History & Tracked Road Sections</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Historical pavement scans, predicted risk progression, and dispatched preventive interventions
            </p>
          </div>

          <span className="text-xs text-slate-500 font-mono">
            {history.length} Saved Records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-bold bg-slate-50 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-3">Prediction ID</th>
                <th className="py-3 px-3">File / Image</th>
                <th className="py-3 px-3">Damage Type</th>
                <th className="py-3 px-3">Severity</th>
                <th className="py-3 px-3">Risk Score</th>
                <th className="py-3 px-3">Future Risk</th>
                <th className="py-3 px-3">Recommended Action</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {history.length === 0 ? (
                <tr>
                  <td colSpan="9" className="py-8 text-center text-slate-400">
                    No predictions recorded yet. Upload a road image above to begin.
                  </td>
                </tr>
              ) : (
                history.map((item) => (
                  <tr key={item.predictionId} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-slate-900">{item.predictionId}</td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        {item.imageUrl && (
                          <img
                            src={item.imageUrl}
                            alt="thumb"
                            className="w-8 h-8 rounded-lg object-cover border border-slate-200 flex-shrink-0"
                          />
                        )}
                        <span className="truncate max-w-[120px] font-mono text-slate-700" title={item.fileName}>
                          {item.fileName}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3 font-semibold text-slate-800">{item.damageType}</td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.severity === 'Critical' ? 'bg-red-100 text-red-800' :
                        item.severity === 'High' ? 'bg-orange-100 text-orange-800' :
                        item.severity === 'Medium' ? 'bg-amber-100 text-amber-800' :
                        'bg-emerald-100 text-emerald-800'
                      }`}>
                        {item.severity}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-slate-900">
                      <span className={getRiskScoreColor(item.riskScore)}>
                        {item.riskScore} / 100
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getRiskBadgeColor(item.riskLevel)}`}>
                        {item.riskLevel}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-600 max-w-xs truncate" title={item.recommendation}>
                      {item.recommendation}
                    </td>
                    <td className="py-3 px-3 text-slate-500 font-mono text-[11px] whitespace-nowrap">
                      {item.createdAt?.split(' ')[0]}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedHistoryItem(item)}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                          title="View Prediction Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCreateWorkOrderFromPrediction(item)}
                          className="px-2 py-1 rounded-lg bg-gov-800 hover:bg-gov-900 text-white font-bold text-[11px] transition-colors flex items-center gap-1"
                          title="Create Work Order"
                        >
                          <Briefcase className="w-3 h-3" />
                          <span>Order</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleDeleteHistory(item.predictionId, e)}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                          title="Delete Record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. DETAIL MODAL FOR HISTORY ITEM */}
      {/* ========================================================================= */}
      {selectedHistoryItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-2xl bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto space-y-4 text-xs">
            <button
              onClick={() => setSelectedHistoryItem(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <span className="font-mono font-bold text-xs bg-gov-100 text-gov-800 px-2 py-0.5 rounded">
                {selectedHistoryItem.predictionId}
              </span>
              <h3 className="font-bold text-base text-slate-900">
                Prediction Assessment Detail
              </h3>
            </div>

            {selectedHistoryItem.imageUrl && (
              <div className="aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-slate-800">
                <img
                  src={selectedHistoryItem.imageUrl}
                  alt="detail"
                  className="w-full h-full object-contain"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200 font-medium">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase">Damage Type</span>
                <span className="font-bold text-slate-900">{selectedHistoryItem.damageType}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase">Severity</span>
                <span className="font-bold text-slate-900">{selectedHistoryItem.severity}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase">Risk Score</span>
                <span className={`font-mono font-bold text-base ${getRiskScoreColor(selectedHistoryItem.riskScore)}`}>
                  {selectedHistoryItem.riskScore} / 100
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase">Future Risk</span>
                <span className={`font-bold ${getRiskScoreColor(selectedHistoryItem.riskScore)}`}>
                  {selectedHistoryItem.futureDeteriorationRisk}
                </span>
              </div>
              <div className="col-span-2">
                <span className="text-slate-400 block text-[10px] uppercase">Location / GPS</span>
                <span className="text-slate-700">
                  {selectedHistoryItem.locationName || 'Location not available for this image.'}
                </span>
              </div>
              <div className="col-span-2">
                <span className="text-slate-400 block text-[10px] uppercase">Recommended Action</span>
                <span className="text-blue-900 font-semibold">{selectedHistoryItem.recommendation}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedHistoryItem(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  handleCreateWorkOrderFromPrediction(selectedHistoryItem);
                  setSelectedHistoryItem(null);
                }}
                className="px-5 py-2 rounded-xl bg-gov-800 hover:bg-gov-900 text-white font-bold flex items-center gap-1.5 shadow-sm"
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>Create Preventive Work Order</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {/* AI Engine Configuration Modal */}
      <AIConfigModal
        isOpen={isAIConfigOpen}
        onClose={() => setIsAIConfigOpen(false)}
        onSaved={(cfg) => setAiStatus(cfg)}
      />
    </div>
  );
};

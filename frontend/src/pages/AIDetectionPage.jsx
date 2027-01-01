import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { DetectionCanvas } from '../components/DetectionCanvas';
import { SensorWaveform } from '../components/SensorWaveform';
import { AIConfigModal } from '../components/AIConfigModal';
import { 
  Cpu, 
  Activity, 
  Upload, 
  Sparkles, 
  ShieldCheck, 
  AlertTriangle, 
  RefreshCw, 
  Layers, 
  Sliders,
  DollarSign,
  Box,
  CheckCircle2,
  XCircle,
  Settings
} from 'lucide-react';

export const AIDetectionPage = () => {
  const [activeTab, setActiveTab] = useState('yolo'); // 'yolo' or 'fusion'
  
  // YOLO Lab state
  const [selectedPreset, setSelectedPreset] = useState('Pothole');
  const [uploadedImage, setUploadedImage] = useState(null);
  const [isInferring, setIsInferring] = useState(false);
  const [aiStatus, setAiStatus] = useState(null);
  const [isAIConfigOpen, setIsAIConfigOpen] = useState(false);

  useEffect(() => {
    api.getAIConfig().then(setAiStatus).catch(() => {});
  }, []);
  const [inferenceResult, setInferenceResult] = useState({
    model_architecture: 'YOLOv11-RoadDamage (Ultralytics PyTorch Engine)',
    inference_time_ms: 31,
    detected: true,
    primary_damage: {
      damage_type: 'Pothole',
      confidence: 0.94,
      confidence_pct: '94%',
      severity: 'Critical',
      risk_score: 92,
      area_sqm: 2.3,
      estimated_depth_cm: 8.4,
      description: 'Severe localized asphalt cavitation exposing aggregate base.',
      bounding_box: { ymin: 0.3, xmin: 0.24, ymax: 0.74, xmax: 0.76, box_color: '#ef4444' }
    },
    repair_cost_estimate: {
      sor_item_code: 'PWD-SOR-4.1.2',
      sor_item_name: 'Bituminous Concrete & DBM Patchwork',
      total_estimated_cost: 4350.0
    }
  });

  // Sensor Fusion state
  const [fusionPeakG, setFusionPeakG] = useState(3.4);
  const [fusionSpeed, setFusionSpeed] = useState(42);
  const [fusionResult, setFusionResult] = useState({
    fusion_status: 'VERIFIED_ROAD_DAMAGE',
    is_verified: true,
    fusion_confidence: 0.96,
    verdict: 'CRITICAL MATCH: Camera optical detection corroborated by 3.4G vertical shock impact.'
  });

  const presetImages = [
    {
      type: 'Pothole',
      name: 'Deep Pothole (Critical)',
      url: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80',
      sampleG: 3.4
    },
    {
      type: 'Alligator Crack',
      name: 'Fatigue Alligator Crack',
      url: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80',
      sampleG: 2.1
    },
    {
      type: 'Transverse Crack',
      name: 'Thermal Transverse Crack',
      url: 'https://images.unsplash.com/photo-1584463699020-008b8b0e8c05?auto=format&fit=crop&w=800&q=80',
      sampleG: 1.4
    },
    {
      type: 'Shadow / False Positive',
      name: 'Tree Shadow (Optical Anomaly)',
      url: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=800&q=80',
      sampleG: 0.9
    }
  ];

  const currentImage = uploadedImage || presetImages.find(p => p.type === selectedPreset)?.url;

  const handleSelectPreset = async (preset) => {
    setSelectedPreset(preset.type);
    setUploadedImage(null);
    setIsInferring(true);
    setFusionPeakG(preset.sampleG);

    try {
      const res = await api.detectAI({
        image_name: `${preset.type.toLowerCase()}_sample.jpg`,
        simulated_type: preset.type
      });
      setInferenceResult(res);

      // Also run fusion
      const fusionRes = await api.verifySensorFusion(
        { detected: preset.type !== 'Shadow / False Positive', damage_type: preset.type, confidence: 0.92 },
        { peak_g: preset.sampleG, vehicle_speed_kmh: fusionSpeed }
      );
      setFusionResult(fusionRes);
    } finally {
      setIsInferring(false);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const dataUrl = event.target.result;
        setUploadedImage(dataUrl);
        setIsInferring(true);
        try {
          const res = await api.detectAI({
            image_name: file.name,
            image_data: dataUrl
          });
          setInferenceResult(res);
        } finally {
          setIsInferring(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFusionSliderChange = async (newG) => {
    setFusionPeakG(newG);
    const res = await api.verifySensorFusion(
      { detected: true, damage_type: selectedPreset, confidence: 0.94 },
      { peak_g: newG, vehicle_speed_kmh: fusionSpeed }
    );
    setFusionResult(res);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-gov-950 via-slate-900 to-indigo-950 text-white shadow-md">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1 rounded bg-blue-500/20 text-blue-300">
              <Cpu className="w-3.5 h-3.5" />
            </span>
            <span className="text-xs font-mono font-bold text-blue-300 uppercase tracking-wider">
              INNOVATION CORE: COMPUTER VISION & INERTIAL SENSOR FUSION
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            AI Road Damage Detection & Sensor Fusion Lab
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">
            Ultralytics YOLOv11 Neural Inference cross-verified with 3-Axis Accelerometer Shock Profiles
          </p>
        </div>

        {/* Tab Toggle & AI Config */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsAIConfigOpen(true)}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-blue-300 border border-slate-700 text-xs font-semibold flex items-center gap-1.5"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>{aiStatus?.cloud_ai_enabled ? 'Cloud AI Active' : 'Configure AI API'}</span>
          </button>
          <div className="flex items-center gap-1.5 p-1 bg-slate-800/80 rounded-xl border border-slate-700 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('yolo')}
            className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
              activeTab === 'yolo' ? 'bg-gov-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>YOLOv11 Detection</span>
          </button>
          <button
            onClick={() => setActiveTab('fusion')}
            className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
              activeTab === 'fusion' ? 'bg-gov-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Sensor Fusion Sandbox</span>
          </button>
          </div>
        </div>
      </div>

      {/* MODULE 1: YOLOv11 DETECTION INTERFACE */}
      {activeTab === 'yolo' && (
        <div className="space-y-6">
          {/* Preset Selectors & Upload */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-slate-700">Benchmark Road Samples:</span>
              {presetImages.map((p) => (
                <button
                  key={p.type}
                  onClick={() => handleSelectPreset(p)}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                    selectedPreset === p.type && !uploadedImage
                      ? 'bg-gov-800 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>

            <label className="cursor-pointer px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold flex items-center gap-2 transition-colors shadow-xs">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Custom Road Image</span>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
          </div>

          {/* Inference Output View */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Visual Canvas (2 Cols) */}
            <div className="lg:col-span-2 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Box className="w-4 h-4 text-gov-800" />
                  YOLOv11 Bounding Box Overlay & Feature Extraction
                </span>
                {isInferring && (
                  <span className="text-xs text-blue-600 font-mono font-bold flex items-center gap-1 animate-pulse">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Inferring tensor (30 FPS)...
                  </span>
                )}
              </div>

              <DetectionCanvas
                imageUrl={currentImage}
                damageType={inferenceResult?.primary_damage?.damage_type || selectedPreset}
                confidence={inferenceResult?.primary_damage?.confidence || 0.94}
                severity={inferenceResult?.primary_damage?.severity || 'Critical'}
                areaSqm={inferenceResult?.primary_damage?.area_sqm ?? 2.4}
                depthCm={inferenceResult?.primary_damage?.estimated_depth_cm ?? 8.5}
                boundingBox={inferenceResult?.primary_damage?.bounding_box}
                detected={inferenceResult?.detected !== false}
              />
            </div>

            {/* Results Panel (1 Col) */}
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4 text-xs">
                <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
                  <span className="font-bold text-slate-900 text-sm">
                    Inference Output Panel
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-emerald-100 text-emerald-800">
                    Confidence: {inferenceResult?.primary_damage?.confidence_pct || '94%'}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-500">Detected Damage:</span>
                    <span className="font-bold text-slate-900">{inferenceResult?.primary_damage?.damage_type}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-500">Severity Classification:</span>
                    <span className={`font-bold ${
                      inferenceResult?.primary_damage?.severity === 'Critical' ? 'text-red-600' : 'text-orange-600'
                    }`}>
                      {inferenceResult?.primary_damage?.severity}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-500">Risk Score:</span>
                    <span className="font-mono font-bold text-slate-800">{inferenceResult?.primary_damage?.risk_score} / 100</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-500">Estimated Area:</span>
                    <span className="font-mono text-slate-800">{inferenceResult?.primary_damage?.area_sqm} sq.m</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-500">Inference Latency:</span>
                    <span className="font-mono text-slate-800">{inferenceResult?.inference_time_ms || 32} ms</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">Architecture:</span>
                    <span className="font-mono text-slate-600 truncate max-w-[160px]" title={inferenceResult?.model_architecture}>
                      {inferenceResult?.model_architecture || 'YOLOv11 PyTorch'}
                    </span>
                  </div>
                </div>

                {/* SOR Rate Item */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Estimated PWD Cost</span>
                  <div className="flex items-baseline justify-between mt-1">
                    <span className="font-bold text-gov-800 text-sm">
                      ₹{inferenceResult?.repair_cost_estimate?.total_estimated_cost?.toLocaleString() || '4,350'}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">
                      {inferenceResult?.repair_cost_estimate?.sor_item_code || 'PWD-SOR-4.1.2'}
                    </span>
                  </div>
                </div>

                <p className="text-[11px] text-slate-500 leading-relaxed italic">
                  {inferenceResult?.primary_damage?.description || "Localized cavitation requiring rapid patch sealing."}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODULE 2: SENSOR FUSION SANDBOX */}
      {activeTab === 'fusion' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Waveform & Sensor Data (2 Cols) */}
            <div className="lg:col-span-2 space-y-4">
              <SensorWaveform
                peakG={fusionPeakG}
                isVerified={fusionResult.is_verified}
              />

              {/* Slider Controls for Evaluators */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4 text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <span className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                    <Sliders className="w-4 h-4 text-gov-800" />
                    Interactive Sensor Shock Calibration (Simulate Road Impact)
                  </span>
                  <span className="font-mono text-gov-800 font-bold">
                    Peak G-Force: {fusionPeakG}G
                  </span>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-slate-600 mb-1">
                      <span>Vertical Shock Impact (Z-Axis G-Force):</span>
                      <span className="font-bold font-mono">{fusionPeakG}G</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="4.5"
                      step="0.1"
                      value={fusionPeakG}
                      onChange={(e) => handleFusionSliderChange(parseFloat(e.target.value))}
                      className="w-full accent-gov-800"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
                      <span>0.5G (Smooth / Shadow)</span>
                      <span className="text-red-500 font-bold">2.2G (Hazard Threshold)</span>
                      <span>4.5G (Severe Crater)</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-slate-600 mb-1">
                      <span>Vehicle Speed (km/h):</span>
                      <span className="font-bold font-mono">{fusionSpeed} km/h</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="80"
                      step="5"
                      value={fusionSpeed}
                      onChange={(e) => setFusionSpeed(parseInt(e.target.value))}
                      className="w-full accent-gov-800"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Fusion Verdict (1 Col) */}
            <div className="space-y-4">
              <div className={`p-5 rounded-2xl border shadow-sm space-y-4 text-xs ${
                fusionResult.is_verified ? 'bg-emerald-50/70 border-emerald-300' : 'bg-amber-50/70 border-amber-300'
              }`}>
                <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                  {fusionResult.is_verified ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                  ) : (
                    <XCircle className="w-6 h-6 text-amber-600" />
                  )}
                  <div>
                    <h4 className="font-bold text-sm text-slate-900">
                      {fusionResult.fusion_status}
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Sensor Fusion Correlator
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between py-1 border-b border-slate-200/60">
                    <span className="text-slate-600">Camera Detection:</span>
                    <span className="font-bold text-slate-900">Pothole Anomaly</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200/60">
                    <span className="text-slate-600">Accelerometer Reading:</span>
                    <span className="font-mono font-bold text-slate-900">{fusionPeakG}G Impact</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200/60">
                    <span className="text-slate-600">Threshold Trigger:</span>
                    <span className="font-mono text-slate-700">&gt; 2.2G Requirement</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-600">Verification Result:</span>
                    <span className={`font-bold ${fusionResult.is_verified ? 'text-emerald-700' : 'text-amber-700'}`}>
                      {fusionResult.is_verified ? 'VERIFIED HAZARD' : 'FALSE POSITIVE REJECTED'}
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-white rounded-xl border border-slate-200 text-slate-800 leading-relaxed font-medium">
                  {fusionResult.verdict}
                </div>

                <div className="text-[11px] text-slate-500 leading-relaxed">
                  <strong>Technical Innovation Note:</strong> By combining optical vision with physical inertial shock, false detections caused by oil slicks, shadows, or painted lines are ruled out before work orders are generated.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <AIConfigModal
        isOpen={isAIConfigOpen}
        onClose={() => setIsAIConfigOpen(false)}
        onSaved={(cfg) => setAiStatus(cfg)}
      />
    </div>
  );
};

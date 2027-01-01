import React, { useState, useRef } from 'react';
import { api } from '../services/api';
import { 
  Send, 
  Search, 
  MapPin, 
  Camera, 
  Upload, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  ShieldAlert, 
  Smartphone, 
  MessageSquare, 
  HelpCircle,
  Sparkles,
  FileText,
  RefreshCw,
  X,
  AlertTriangle
} from 'lucide-react';

export const CitizenPortal = ({ 
  citizenReports = [], 
  onSubmitReport, 
  activeSubTab = 'report' 
}) => {
  const [currentTab, setCurrentTab] = useState(activeSubTab);
  const [trackingIdInput, setTrackingIdInput] = useState('CIT-2026-8941');
  const [searchedReport, setSearchedReport] = useState(citizenReports[0] || null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(null);
  const [formError, setFormError] = useState('');

  // Image Upload State
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [fileSizeText, setFileSizeText] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  // Form State
  const [formData, setFormData] = useState({
    citizen_name: 'Rahul Verma',
    phone: '+91 98300 45678',
    damage_type: 'Pothole',
    severity: 'High',
    location: 'Near Lajpat Nagar Metro Pillar 124',
    latitude: 28.5684,
    longitude: 77.2428,
    description: 'Deep localized pothole filled with rainwater, endangering daily two-wheeler commuters.'
  });

  const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

  const validateAndSetFile = (file) => {
    setFormError('');
    if (!file) return;

    const fileType = file.type?.toLowerCase() || '';
    const fileExt = file.name?.split('.').pop()?.toLowerCase() || '';
    const isAllowedExt = ['jpg', 'jpeg', 'png', 'webp'].includes(fileExt);

    if (!ALLOWED_TYPES.includes(fileType) && !isAllowedExt) {
      setFormError('Only JPG, JPEG, PNG and WEBP images are allowed.');
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setFormError('Image size must be below 10 MB.');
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
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUseCurrentGPS = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setFormData({
            ...formData,
            latitude: parseFloat(pos.coords.latitude.toFixed(6)),
            longitude: parseFloat(pos.coords.longitude.toFixed(6)),
            location: 'Detected Device GPS Location'
          });
        },
        () => {
          setFormData({
            ...formData,
            latitude: 28.5684,
            longitude: 77.2428,
            location: 'Ring Road Corridor, Delhi'
          });
        }
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    // Road Image is required
    if (!selectedFile) {
      setFormError('Please upload a road image.');
      return;
    }

    setIsSubmitting(true);
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('image', selectedFile);
      formDataToSend.append('hazardType', formData.damage_type);
      formDataToSend.append('damage_type', formData.damage_type);
      formDataToSend.append('severity', formData.severity);
      formDataToSend.append('location', formData.location);
      formDataToSend.append('latitude', formData.latitude);
      formDataToSend.append('longitude', formData.longitude);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('citizen_name', formData.citizen_name);
      formDataToSend.append('phone', formData.phone);

      const res = await api.submitCitizenReport(formDataToSend);
      if (res && res.report) {
        setSubmissionSuccess(res.report);
        if (onSubmitReport) onSubmitReport(res.report);
        setSearchedReport(res.report);
        handleRemoveImage();
      } else {
        setFormError('Failed to submit road hazard report. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setFormError(err.message || 'Upload failure. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTrackSearch = async (e) => {
    e.preventDefault();
    const res = await api.getCitizenReportByTrackingId(trackingIdInput.trim());
    if (res && res.report) {
      setSearchedReport(res.report);
    } else {
      const matchLocal = citizenReports.find(r => r.tracking_id?.toLowerCase() === trackingIdInput.trim().toLowerCase());
      setSearchedReport(matchLocal || null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-emerald-950 via-slate-900 to-gov-950 text-white shadow-md">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-mono font-bold text-emerald-300 uppercase tracking-wider">
              CITIZEN ROAD GRIEVANCE & SAFETY PORTAL
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            AI Vahana Mitra Citizen Portal
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">
            Report road hazards in 60 seconds with photo & GPS. Transparently track repairs until AI certified.
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-800/80 rounded-xl border border-slate-700 text-xs font-semibold">
          <button
            onClick={() => { setCurrentTab('report'); setSubmissionSuccess(null); }}
            className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
              currentTab === 'report' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>Report Hazard</span>
          </button>

          <button
            onClick={() => setCurrentTab('track')}
            className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
              currentTab === 'track' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>Track Complaint</span>
          </button>

          <button
            onClick={() => setCurrentTab('my_reports')}
            className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
              currentTab === 'my_reports' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>My Submissions</span>
          </button>
        </div>
      </div>

      {/* PWA & WhatsApp Integration Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-700 flex items-center justify-center">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-slate-900">PWA Offline-Ready & WhatsApp Bot Enabled</span>
            <p className="text-slate-500 text-[11px]">
              Citizens can install as PWA or message GPS photos to WhatsApp Bot at <span className="font-mono font-bold text-slate-800">+91 99990 VAHAN</span>
            </p>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-slate-100 text-slate-700">
          WhatsApp Business Cloud API Architecture Ready
        </span>
      </div>

      {/* Hidden Native File Input */}
      <input
        ref={fileInputRef}
        id="citizen-road-hazard-file-input"
        type="file"
        accept="image/png,image/jpeg,image/jpg,image/webp"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* ========================================================================= */}
      {/* TAB 1: REPORT ROAD DAMAGE FORM */}
      {/* ========================================================================= */}
      {currentTab === 'report' && (
        <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
          {submissionSuccess ? (
            <div className="text-center py-6 space-y-4 animate-in fade-in">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Road Hazard Successfully Reported!
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Your complaint reference ID is <strong className="font-mono text-emerald-800">{submissionSuccess.tracking_id}</strong>. Queued for patrol vehicle sensor cross-validation.
                </p>
              </div>

              {/* Submitted Image Preview */}
              {submissionSuccess.image_url && (
                <div className="max-w-xs mx-auto rounded-xl overflow-hidden border border-slate-200 bg-slate-900 aspect-video shadow-sm">
                  <img
                    src={submissionSuccess.image_url}
                    alt="Submitted road hazard"
                    className="w-full h-full object-contain"
                  />
                </div>
              )}

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-left text-xs font-mono max-w-md mx-auto space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-400">Tracking Reference:</span>
                  <span className="font-bold text-slate-900">{submissionSuccess.tracking_id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Hazard Type:</span>
                  <span className="font-bold text-slate-900">{submissionSuccess.damage_type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Severity:</span>
                  <span className="font-bold text-orange-700">{submissionSuccess.severity}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Location:</span>
                  <span className="font-medium text-slate-800 truncate max-w-[220px]">{submissionSuccess.location}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Status:</span>
                  <span className="font-bold text-emerald-700">{submissionSuccess.status}</span>
                </div>
              </div>

              <div className="flex justify-center gap-3 pt-2">
                <button
                  onClick={() => {
                    setTrackingIdInput(submissionSuccess.tracking_id);
                    setCurrentTab('track');
                  }}
                  className="px-5 py-2.5 rounded-xl bg-gov-800 hover:bg-gov-900 text-white font-bold text-xs shadow-md transition-colors"
                >
                  Track Complaint Progress
                </button>
                <button
                  onClick={() => {
                    setSubmissionSuccess(null);
                    handleRemoveImage();
                  }}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50"
                >
                  Report Another Hazard
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="pb-3 border-b border-slate-100">
                <h3 className="text-base font-bold text-slate-900">
                  Submit Citizen Road Grievance
                </h3>
                <p className="text-slate-500 text-xs mt-0.5">
                  Upload a photo of the pothole or crack from your computer. AI will geo-tag and cross-verify with transit vehicles.
                </p>
              </div>

              {/* Error Alert */}
              {formError && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold flex items-center justify-between gap-2 animate-in fade-in">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-600" />
                    <span>{formError}</span>
                  </div>
                  <button type="button" onClick={() => setFormError('')} className="text-red-400 hover:text-red-600">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* 1. UPLOAD ROAD IMAGE SECTION */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                  <span>Road Image * (Required)</span>
                  <span className="text-[11px] font-normal text-slate-400">JPG, JPEG, PNG, WEBP (Max 10 MB)</span>
                </label>

                {!selectedFile ? (
                  /* Modern Upload Card */
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`
                      p-7 sm:p-9 rounded-2xl border-2 border-dashed transition-all text-center flex flex-col items-center justify-center space-y-3 cursor-pointer select-none
                      ${isDragging 
                        ? 'border-emerald-600 bg-emerald-50/70 scale-[0.99]' 
                        : 'border-slate-300 bg-slate-50/70 hover:border-emerald-600 hover:bg-emerald-50/40'}
                    `}
                  >
                    <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center shadow-xs">
                      <Camera className="w-7 h-7 text-emerald-700" />
                    </div>

                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        📷 Upload Road Image
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Click to browse from your computer or Drag & Drop image here
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-sm transition-all flex items-center gap-1.5 hover:scale-[1.02]"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Choose Image</span>
                    </button>
                  </div>
                ) : (
                  /* Image Preview Card */
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="relative aspect-video max-h-64 rounded-xl overflow-hidden bg-slate-900 border border-slate-200 flex items-center justify-center">
                      <img
                        src={previewUrl}
                        alt="Road hazard preview"
                        className="w-full h-full object-contain"
                      />
                      <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded-lg bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-mono">
                        {fileSizeText}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                      <div>
                        <span className="font-bold text-slate-800 font-mono block truncate max-w-xs">{selectedFile.name}</span>
                        <span className="text-slate-500 text-[11px]">Size: {fileSizeText}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold text-xs transition-colors flex items-center gap-1"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Change Image</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 font-semibold text-xs border border-red-200 transition-colors flex items-center gap-1"
                        >
                          <X className="w-3 h-3" />
                          <span>Remove Image</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 2. HAZARD TYPE & SEVERITY */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Hazard Type *
                  </label>
                  <select
                    value={formData.damage_type}
                    onChange={(e) => setFormData({ ...formData, damage_type: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  >
                    <option value="Pothole">Pothole</option>
                    <option value="Crack">Crack</option>
                    <option value="Damaged Road">Damaged Road</option>
                    <option value="Waterlogging">Waterlogging</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Severity *
                  </label>
                  <select
                    value={formData.severity}
                    onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  >
                    <option value="Low">Low (Minor Surface Roughness)</option>
                    <option value="Medium">Medium (Developing Hazard)</option>
                    <option value="High">High (Immediate Traffic Hazard)</option>
                    <option value="Critical">Critical (Severe Collision Risk)</option>
                  </select>
                </div>
              </div>

              {/* 3. LOCATION & GPS */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-bold text-slate-700">Location / GPS Landmark *</label>
                  <button
                    type="button"
                    onClick={handleUseCurrentGPS}
                    className="text-gov-700 hover:text-gov-900 font-bold flex items-center gap-1 text-[11px]"
                  >
                    <MapPin className="w-3 h-3" />
                    <span>Auto-Detect GPS</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  required
                  placeholder="e.g. Ring Road near Metro Pillar 124"
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-800 font-medium focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
                <div className="mt-1 flex gap-3 text-[11px] text-slate-500 font-mono">
                  <span>Lat: {formData.latitude}</span>
                  <span>Lon: {formData.longitude}</span>
                </div>
              </div>

              {/* 4. DESCRIPTION */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Description *
                </label>
                <textarea
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                  placeholder="Describe depth, water accumulation, traffic impact or safety concerns..."
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-800 font-medium focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-bold shadow-md transition-all flex items-center justify-center gap-2 hover:scale-[1.01]"
              >
                <Send className="w-4 h-4" />
                <span>{isSubmitting ? 'Submitting & Geo-Tagging...' : 'Submit Report'}</span>
              </button>
            </form>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: CITIZEN REPORT TRACKING */}
      {/* ========================================================================= */}
      {currentTab === 'track' && (
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Search Box */}
          <form onSubmit={handleTrackSearch} className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs flex gap-2">
            <input
              type="text"
              value={trackingIdInput}
              onChange={(e) => setTrackingIdInput(e.target.value)}
              placeholder="Enter Complaint Tracking ID (e.g. CIT-2026-8941)"
              className="flex-1 p-2.5 rounded-xl border border-slate-200 font-mono text-xs text-slate-900 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-gov-600"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gov-800 hover:bg-gov-900 text-white text-xs font-bold transition-colors flex items-center gap-1.5"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Track</span>
            </button>
          </form>

          {/* Searched Report Stepper */}
          {searchedReport ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                    COMPLAINT REFERENCE
                  </span>
                  <h3 className="text-base font-bold text-slate-900 font-mono">
                    {searchedReport.tracking_id}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">{searchedReport.location}</p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
                    {searchedReport.status}
                  </span>
                </div>
              </div>

              {/* Photo Evidence in Tracking View */}
              {searchedReport.image_url && (
                <div className="max-w-md mx-auto aspect-video rounded-xl overflow-hidden bg-slate-900 border border-slate-200 shadow-xs">
                  <img
                    src={searchedReport.image_url}
                    alt="Distress Evidence"
                    className="w-full h-full object-contain"
                  />
                </div>
              )}

              {/* 8-Step Timeline */}
              <div className="space-y-4">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                  8-Stage Resolution Timeline
                </span>

                <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                  {searchedReport.timeline?.map((step, idx) => {
                    return (
                      <div key={idx} className="relative flex items-start gap-3 text-xs">
                        <div className={`
                          absolute -left-6 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border-2 border-white shadow-xs
                          ${step.completed ? 'bg-emerald-500 text-white' : 'bg-slate-300 text-slate-600'}
                        `}>
                          {step.completed ? '✓' : idx + 1}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className={`font-bold ${step.completed ? 'text-slate-900' : 'text-slate-400'}`}>
                              {step.step}
                            </span>
                            {step.timestamp && (
                              <span className="text-[10px] text-slate-400 font-mono">
                                {step.timestamp}
                              </span>
                            )}
                          </div>
                          {step.notes && (
                            <p className="text-slate-500 text-[11px] mt-0.5">
                              {step.notes}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-slate-400 bg-white rounded-2xl border border-slate-200">
              No complaint found matching ID "{trackingIdInput}".
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: MY SUBMISSIONS */}
      {/* ========================================================================= */}
      {currentTab === 'my_reports' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <div>
              <h3 className="text-base font-bold text-slate-900">My Road Hazard Submissions</h3>
              <p className="text-xs text-slate-500">Track all complaints filed with photo evidence and GPS timestamps</p>
            </div>
            <span className="text-xs font-mono font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">
              {citizenReports.length} Reports Logged
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {citizenReports.length === 0 ? (
              <div className="col-span-2 p-10 text-center text-slate-400 bg-white rounded-2xl border border-slate-200">
                No road hazard submissions recorded yet. Click "Report Hazard" to submit your first report.
              </div>
            ) : (
              citizenReports.map((r) => (
                <div key={r.id || r.tracking_id} className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3 text-xs hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg">
                      {r.tracking_id}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                      {r.status}
                    </span>
                  </div>

                  {/* Submitted Road Hazard Image */}
                  <div className="aspect-video rounded-xl overflow-hidden bg-slate-900 border border-slate-200">
                    <img 
                      src={r.image_url} 
                      alt={r.damage_type} 
                      className="w-full h-full object-contain" 
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-slate-900 text-sm">{r.damage_type || r.hazard_type}</h4>
                      {r.severity && (
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          r.severity === 'Critical' ? 'bg-red-100 text-red-800' :
                          r.severity === 'High' ? 'bg-orange-100 text-orange-800' :
                          'bg-amber-100 text-amber-800'
                        }`}>
                          {r.severity}
                        </span>
                      )}
                    </div>
                    <p className="text-slate-500 text-[11px] truncate flex items-center gap-1">
                      <MapPin className="w-3 h-3 flex-shrink-0 text-slate-400" />
                      <span>{r.location}</span>
                    </p>
                    {r.description && (
                      <p className="text-slate-600 text-[11px] line-clamp-2 pt-0.5">
                        {r.description}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => {
                      setTrackingIdInput(r.tracking_id);
                      setSearchedReport(r);
                      setCurrentTab('track');
                    }}
                    className="w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold text-slate-700 text-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>View 8-Step Timeline</span>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

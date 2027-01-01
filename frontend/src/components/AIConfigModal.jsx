import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { X, Cpu, Key, CheckCircle2, AlertCircle, Zap, Save, Loader2 } from 'lucide-react';

export const AIConfigModal = ({ isOpen, onClose, onSaved }) => {
  const [status, setStatus] = useState(null);
  const [provider, setProvider] = useState('auto');
  const [geminiKey, setGeminiKey] = useState('');
  const [geminiModel, setGeminiModel] = useState('gemini-3.5-flash-lite');
  const [openaiKey, setOpenaiKey] = useState('');
  const [openaiModel, setOpenaiModel] = useState('gpt-4o-mini');
  const [groqKey, setGroqKey] = useState('');
  const [groqModel, setGroqModel] = useState('meta-llama/llama-4-scout-17b-16e-instruct');
  const [openrouterKey, setOpenrouterKey] = useState('');
  const [openrouterModel, setOpenrouterModel] = useState('google/gemini-2.0-flash-001');
  const [customBaseUrl, setCustomBaseUrl] = useState('');
  const [customKey, setCustomKey] = useState('');
  const [customModel, setCustomModel] = useState('');

  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testResult, setTestResult] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    setTestResult(null);
    api.getAIConfig().then((cfg) => {
      setStatus(cfg);
      setProvider(cfg.selected_provider || 'auto');
      if (cfg.providers?.gemini) {
        setGeminiKey(cfg.providers.gemini.masked_key || '');
        setGeminiModel(cfg.providers.gemini.model || 'gemini-3.5-flash-lite');
      }
      if (cfg.providers?.openai) {
        setOpenaiKey(cfg.providers.openai.masked_key || '');
        setOpenaiModel(cfg.providers.openai.model || 'gpt-4o-mini');
      }
      if (cfg.providers?.groq) {
        setGroqKey(cfg.providers.groq.masked_key || '');
        setGroqModel(cfg.providers.groq.model || 'meta-llama/llama-4-scout-17b-16e-instruct');
      }
      if (cfg.providers?.openrouter) {
        setOpenrouterKey(cfg.providers.openrouter.masked_key || '');
        setOpenrouterModel(cfg.providers.openrouter.model || 'google/gemini-2.0-flash-001');
      }
      if (cfg.providers?.custom) {
        setCustomBaseUrl(cfg.providers.custom.base_url || '');
        setCustomKey(cfg.providers.custom.masked_key || '');
        setCustomModel(cfg.providers.custom.model || '');
      }
    });
  }, [isOpen]);

  if (!isOpen) return null;

  const buildPayload = () => ({
    provider,
    gemini_api_key: geminiKey,
    gemini_model: geminiModel,
    openai_api_key: openaiKey,
    openai_model: openaiModel,
    groq_api_key: groqKey,
    groq_model: groqModel,
    openrouter_api_key: openrouterKey,
    openrouter_model: openrouterModel,
    custom_base_url: customBaseUrl,
    custom_api_key: customKey,
    custom_model: customModel,
    persist_env: true,
  });

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setTestResult(null);
    try {
      const updated = await api.updateAIConfig(buildPayload());
      setStatus(updated);
      setTestResult({
        success: true,
        message: `Saved! Active engine: ${updated.active_provider_label}`,
      });
      if (onSaved) onSaved(updated);
    } catch (err) {
      setTestResult({ success: false, message: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      await api.updateAIConfig(buildPayload());
      const res = await api.testAIConnection({
        provider: provider === 'auto' ? undefined : provider,
      });
      setTestResult(res);
    } catch (err) {
      setTestResult({ success: false, message: err.message });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-xl bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 bg-gradient-to-r from-slate-900 to-gov-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Cpu className="w-5 h-5 text-blue-400" />
            <div>
              <h3 className="font-black text-base">AI Vision Engine Configuration</h3>
              <p className="text-[11px] text-slate-300">
                Connect Gemini, OpenAI, Groq, or OpenRouter for live multimodal road prediction
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-4 text-xs">
          {status && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <span className="text-slate-500 font-semibold">Active Engine:</span>
              <span className={`px-2.5 py-1 rounded-full font-bold ${
                status.cloud_ai_enabled ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
              }`}>
                {status.active_provider_label}
              </span>
            </div>
          )}

          <div>
            <label className="block font-bold text-slate-700 mb-1">Preferred AI Provider</label>
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold text-slate-800 bg-white"
            >
              <option value="auto">Auto (First Configured Cloud AI → Local CV Fallback)</option>
              <option value="gemini">Google Gemini Vision (Recommended)</option>
              <option value="openai">OpenAI Vision (GPT-4o / GPT-4o-mini)</option>
              <option value="groq">Groq Vision (Llama 4 Scout)</option>
              <option value="openrouter">OpenRouter Vision</option>
              <option value="custom">Custom OpenAI-Compatible Endpoint</option>
              <option value="local_cv">Offline Local Computer Vision (Pillow)</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-blue-50/50 border border-blue-200">
            <div className="sm:col-span-2 font-bold text-blue-900 flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5" />
              <span>Google Gemini API (Free tier at aistudio.google.com)</span>
            </div>
            <input
              type="password"
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              placeholder="GEMINI_API_KEY (AIza...)"
              className="p-2 rounded-lg border border-slate-300 bg-white font-mono"
            />
            <input
              type="text"
              value={geminiModel}
              onChange={(e) => setGeminiModel(e.target.value)}
              placeholder="gemini-3.5-flash-lite"
              className="p-2 rounded-lg border border-slate-300 bg-white font-mono"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="sm:col-span-2 font-bold text-slate-800">OpenAI Vision API</div>
            <input
              type="password"
              value={openaiKey}
              onChange={(e) => setOpenaiKey(e.target.value)}
              placeholder="OPENAI_API_KEY (sk-...)"
              className="p-2 rounded-lg border border-slate-300 bg-white font-mono"
            />
            <input
              type="text"
              value={openaiModel}
              onChange={(e) => setOpenaiModel(e.target.value)}
              placeholder="gpt-4o-mini"
              className="p-2 rounded-lg border border-slate-300 bg-white font-mono"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="sm:col-span-2 font-bold text-slate-800">Groq Vision API</div>
            <input
              type="password"
              value={groqKey}
              onChange={(e) => setGroqKey(e.target.value)}
              placeholder="GROQ_API_KEY (gsk_...)"
              className="p-2 rounded-lg border border-slate-300 bg-white font-mono"
            />
            <input
              type="text"
              value={groqModel}
              onChange={(e) => setGroqModel(e.target.value)}
              placeholder="meta-llama/llama-4-scout-17b-16e-instruct"
              className="p-2 rounded-lg border border-slate-300 bg-white font-mono"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="sm:col-span-2 font-bold text-slate-800">OpenRouter / Custom OpenAI-Compatible</div>
            <input
              type="password"
              value={openrouterKey}
              onChange={(e) => setOpenrouterKey(e.target.value)}
              placeholder="OPENROUTER_API_KEY"
              className="p-2 rounded-lg border border-slate-300 bg-white font-mono"
            />
            <input
              type="text"
              value={openrouterModel}
              onChange={(e) => setOpenrouterModel(e.target.value)}
              placeholder="google/gemini-2.0-flash-001"
              className="p-2 rounded-lg border border-slate-300 bg-white font-mono"
            />
            {provider === 'custom' && (
              <>
                <input
                  type="text"
                  value={customBaseUrl}
                  onChange={(e) => setCustomBaseUrl(e.target.value)}
                  placeholder="https://your-endpoint/v1"
                  className="p-2 rounded-lg border border-slate-300 bg-white font-mono sm:col-span-2"
                />
                <input
                  type="password"
                  value={customKey}
                  onChange={(e) => setCustomKey(e.target.value)}
                  placeholder="CUSTOM_AI_API_KEY"
                  className="p-2 rounded-lg border border-slate-300 bg-white font-mono"
                />
                <input
                  type="text"
                  value={customModel}
                  onChange={(e) => setCustomModel(e.target.value)}
                  placeholder="Custom model name"
                  className="p-2 rounded-lg border border-slate-300 bg-white font-mono"
                />
              </>
            )}
          </div>

          {testResult && (
            <div className={`p-3 rounded-xl border flex items-center gap-2 font-semibold ${
              testResult.success
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}>
              {testResult.success ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
              <span>{testResult.message}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={handleTest}
              disabled={testing}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold flex items-center gap-1.5"
            >
              {testing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5 text-amber-600" />}
              <span>Test Connection</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-gov-800 hover:bg-gov-900 text-white font-bold flex items-center gap-1.5 shadow-sm"
              >
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                <span>Save & Activate</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

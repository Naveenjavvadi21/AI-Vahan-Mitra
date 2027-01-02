import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { CloudflareTurnstileWidget } from '../components/CloudflareTurnstileWidget';
import {
  ShieldCheck,
  Lock,
  User,
  Mail,
  ArrowRight,
  Eye,
  EyeOff,
  AlertCircle,
  X,
  CheckCircle2,
  UserPlus,
  KeyRound,
  Settings,
  Save,
  Loader2,
  Building2,
} from 'lucide-react';

export const LoginPage = ({ onLoginSuccess }) => {
  const { login, setAuthSession } = useAuth();
  const [authTab, setAuthTab] = useState('login'); // 'login' | 'register'

  // Sign-In State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Government Authority');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Cloudflare & Email Config State
  const [cfConfig, setCfConfig] = useState(null);
  const [showEmailSetupModal, setShowEmailSetupModal] = useState(false);
  const [setupMethodTab, setSetupMethodTab] = useState('gmail'); // 'cloudflare' | 'gmail' | 'resend'
  const [showAdvancedTurnstile, setShowAdvancedTurnstile] = useState(false);
  const [testEmailAddr, setTestEmailAddr] = useState('');
  const [testingEmail, setTestingEmail] = useState(false);
  const [setupSaving, setSetupSaving] = useState(false);
  const [setupStatus, setSetupStatus] = useState(null);
  const [setupForm, setSetupForm] = useState({
    turnstile_site_key: '',
    turnstile_secret_key: '',
    cf_worker_url: '',
    cf_worker_secret: '',
    resend_api_key: '',
    smtp_host: 'smtp.gmail.com',
    smtp_port: '587',
    smtp_user: '',
    smtp_pass: '',
    email_from: '',
  });

  // New User Registration + Cloudflare Email OTP State
  const [regForm, setRegForm] = useState({
    name: '',
    username: '',
    email: '',
    role: 'Citizen',
    department: '',
    password: '',
    confirmPassword: '',
  });
  const [regStep, setRegStep] = useState('details'); // 'details' | 'otp'
  const [regTurnstileToken, setRegTurnstileToken] = useState('');
  const [regTurnstileReset, setRegTurnstileReset] = useState(0);
  const [regOtp, setRegOtp] = useState('');
  const [regDeliveryChannel, setRegDeliveryChannel] = useState('');

  // Forgot Password (Cloudflare + Email OTP) State
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotStep, setForgotStep] = useState('email'); // 'email' | 'otp' | 'done'
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [forgotTurnstileToken, setForgotTurnstileToken] = useState('');
  const [forgotTurnstileReset, setForgotTurnstileReset] = useState(0);
  const [forgotError, setForgotError] = useState('');

  const loadCloudflareConfig = async () => {
    const cfg = await api.getCloudflareConfig();
    setCfConfig(cfg);
    setSetupForm((prev) => ({
      ...prev,
      turnstile_site_key: cfg.turnstile_mode === 'production' ? (cfg.turnstile_site_key || '') : '',
      cf_worker_url: cfg.cf_worker_url || '',
      cf_worker_secret: cfg.cf_worker_secret_masked || '',
      smtp_host: cfg.smtp_host || 'smtp.gmail.com',
      smtp_port: String(cfg.smtp_port || 587),
      smtp_user: cfg.smtp_user || '',
      email_from: cfg.email_from || '',
    }));
    if (cfg.email_transport === 'cloudflare_worker') setSetupMethodTab('cloudflare');
    else if (cfg.email_transport === 'resend') setSetupMethodTab('resend');
    else setSetupMethodTab('gmail');
  };

  useEffect(() => {
    loadCloudflareConfig();
  }, []);

  const routeToDashboard = (loggedUser) => {
    if (!onLoginSuccess || !loggedUser) return;
    if (loggedUser.role === 'Admin') onLoginSuccess('admin_dashboard');
    else if (loggedUser.role === 'Citizen') onLoginSuccess('citizen_portal');
    else onLoginSuccess('authority_dashboard');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const loggedUser = await login(username.trim(), role, password);
      if (loggedUser) {
        routeToDashboard(loggedUser);
      } else {
        setErrorMessage('Authentication failed. Please verify your credentials.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendRegOtp = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (regForm.password !== regForm.confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }
    if (!regTurnstileToken) {
      setErrorMessage('Please complete the Cloudflare Turnstile verification check.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await api.sendRegistrationOTP({
        name: regForm.name,
        username: regForm.username,
        email: regForm.email,
        role: regForm.role,
        department: regForm.department,
        password: regForm.password,
        turnstile_token: regTurnstileToken,
      });
      setRegDeliveryChannel(res.delivery_channel || 'email');
      setRegStep('otp');
      setSuccessMessage(res.message);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to send verification OTP.');
      setRegTurnstileToken('');
      setRegTurnstileReset((c) => c + 1);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyRegOtp = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);
    try {
      const res = await api.verifyRegistrationOTP(regForm.email, regOtp);
      if (res?.user && res?.token) {
        setAuthSession(res.user, res.token);
        routeToDashboard(res.user);
      }
    } catch (err) {
      setErrorMessage(err.message || 'Invalid OTP code.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotSendOtp = async (e) => {
    e.preventDefault();
    setForgotError('');
    if (!forgotTurnstileToken) {
      setForgotError('Please complete the Cloudflare Turnstile verification.');
      return;
    }
    setIsLoading(true);
    try {
      await api.sendForgotPasswordOTP(forgotEmail, forgotTurnstileToken);
      setForgotStep('otp');
    } catch (err) {
      setForgotError(err.message);
      setForgotTurnstileToken('');
      setForgotTurnstileReset((c) => c + 1);
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotReset = async (e) => {
    e.preventDefault();
    setForgotError('');
    setIsLoading(true);
    try {
      await api.resetPasswordWithOTP(forgotEmail, forgotOtp, forgotNewPassword);
      setForgotStep('done');
    } catch (err) {
      setForgotError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveEmailSetup = async (e) => {
    e.preventDefault();
    setSetupSaving(true);
    setSetupStatus(null);
    const transportMap = { gmail: 'smtp', cloudflare: 'cloudflare_worker', resend: 'resend' };
    try {
      const res = await api.updateEmailOTPConfig({
        ...setupForm,
        preferred_email_transport: transportMap[setupMethodTab] || 'auto',
        persist_env: true,
      });
      setCfConfig(res);
      setErrorMessage('');
      setSetupStatus({
        success: true,
        message: `Saved! Email OTP transport: ${res.email_transport.toUpperCase()}`,
      });
    } catch (err) {
      setSetupStatus({ success: false, message: err.message });
    } finally {
      setSetupSaving(false);
    }
  };

  const handleTestEmailSend = async () => {
    setTestingEmail(true);
    setSetupStatus(null);
    const transportMap = { gmail: 'smtp', cloudflare: 'cloudflare_worker', resend: 'resend' };
    try {
      const saved = await api.updateEmailOTPConfig({
        ...setupForm,
        preferred_email_transport: transportMap[setupMethodTab] || 'auto',
        persist_env: true,
      });
      setCfConfig(saved);
      const res = await api.testEmailOTP(
        testEmailAddr || setupForm.smtp_user || regForm.email,
        transportMap[setupMethodTab]
      );
      setSetupStatus({ success: true, message: res.message });
    } catch (err) {
      setSetupStatus({ success: false, message: err.message });
    } finally {
      setTestingEmail(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
        {/* Header Ribbon */}
        <div className="bg-gov-950 text-white p-6 text-center relative">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-gov-700 to-blue-500 mx-auto flex items-center justify-center text-white mb-3 shadow-lg">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold tracking-tight">AI Vahana Mitra Portal</h2>
          <p className="text-xs text-slate-300 mt-1">
            Username & Password Sign-In • Cloudflare Email OTP Verification
          </p>

          {/* Auth Mode Switch Tabs */}
          <div className="mt-4 grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-900/90 border border-slate-800 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setAuthTab('login');
                setErrorMessage('');
                setSuccessMessage('');
              }}
              className={`py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                authTab === 'login' ? 'bg-gov-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab('register');
                setErrorMessage('');
                setSuccessMessage('');
              }}
              className={`py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                authTab === 'register' ? 'bg-gov-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>New User (Email OTP)</span>
            </button>
          </div>
        </div>

        {/* Form Container */}
        <div className="p-6 sm:p-7">
          {errorMessage && (
            <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold flex items-start gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-600 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold flex items-start gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600 mt-0.5" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* TAB 1: USERNAME & PASSWORD SIGN IN */}
          {authTab === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Designated Access Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 text-slate-800 text-xs font-semibold focus:ring-2 focus:ring-gov-600 focus:outline-none bg-slate-50"
                >
                  <option value="Government Authority">Government Authority (PWD / Smart City / NHAI)</option>
                  <option value="Admin">System Administrator</option>
                  <option value="Citizen">Citizen / General Public User</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Username or Email
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter username or verified email"
                    required
                    autoComplete="username"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-slate-800 text-xs font-medium focus:ring-2 focus:ring-gov-600 focus:outline-none"
                  />
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotStep('email');
                      setForgotError('');
                      setShowForgotModal(true);
                    }}
                    className="text-xs text-gov-700 hover:text-gov-900 font-semibold"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    autoComplete="current-password"
                    className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-300 text-slate-800 text-xs font-medium focus:ring-2 focus:ring-gov-600 focus:outline-none"
                  />
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 rounded-xl bg-gov-800 hover:bg-gov-900 disabled:opacity-50 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 mt-2"
              >
                <span>{isLoading ? 'Authenticating...' : 'Sign In with Password'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* TAB 2: NEW USER REGISTRATION WITH CLOUDFLARE TURNSTILE + REAL EMAIL OTP */}
          {authTab === 'register' && (
            <div className="space-y-4">
              {/* Cloudflare Email Delivery Status */}
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px]">
                <span className="font-semibold text-slate-600">
                  OTP Delivery:{' '}
                  <strong className={cfConfig?.email_configured ? 'text-emerald-700' : 'text-amber-700'}>
                    {cfConfig?.email_configured ? cfConfig.email_transport.replace('_', ' ').toUpperCase() : 'Not Configured'}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMessage('');
                    setSetupStatus(null);
                    setShowEmailSetupModal(true);
                  }}
                  className="text-gov-700 hover:text-gov-900 font-bold flex items-center gap-1 underline"
                >
                  <Settings className="w-3 h-3" />
                  <span>Cloudflare / Email Setup</span>
                </button>
              </div>

              {regStep === 'details' ? (
                <form onSubmit={handleSendRegOtp} className="space-y-3 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Full Name</label>
                      <input
                        type="text"
                        required
                        value={regForm.name}
                        onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                        placeholder="e.g. Naveen Kumar"
                        className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-gov-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Username</label>
                      <input
                        type="text"
                        required
                        value={regForm.username}
                        onChange={(e) => setRegForm({ ...regForm, username: e.target.value })}
                        placeholder="e.g. naveen_21"
                        className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-gov-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Email Address (for OTP Verification)</label>
                    <div className="relative">
                      <input
                        type="email"
                        required
                        value={regForm.email}
                        onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                        placeholder="you@gmail.com"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-gov-600 focus:outline-none"
                      />
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Account Role</label>
                      <select
                        value={regForm.role}
                        onChange={(e) => setRegForm({ ...regForm, role: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-slate-50 font-semibold"
                      >
                        <option value="Citizen">Citizen</option>
                        <option value="Government Authority">Government Authority</option>
                        <option value="Admin">Admin</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Department / City</label>
                      <div className="relative">
                        <input
                          type="text"
                          value={regForm.department}
                          onChange={(e) => setRegForm({ ...regForm, department: e.target.value })}
                          placeholder="e.g. PWD / Delhi"
                          className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-gov-600 focus:outline-none"
                        />
                        <Building2 className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Password</label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={regForm.password}
                        onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                        placeholder="Min 6 characters"
                        className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-gov-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Confirm Password</label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={regForm.confirmPassword}
                        onChange={(e) => setRegForm({ ...regForm, confirmPassword: e.target.value })}
                        placeholder="Repeat password"
                        className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-gov-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <CloudflareTurnstileWidget
                    siteKey={cfConfig?.turnstile_site_key}
                    onVerify={(tok) => setRegTurnstileToken(tok)}
                    onExpire={() => setRegTurnstileToken('')}
                    resetCounter={regTurnstileReset}
                  />

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3.5 rounded-xl bg-gov-800 hover:bg-gov-900 disabled:opacity-50 text-white font-bold flex items-center justify-center gap-2 shadow-md"
                  >
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                    <span>{isLoading ? 'Sending OTP...' : 'Verify with Cloudflare & Send Email OTP'}</span>
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyRegOtp} className="space-y-4 text-xs">
                  <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200 text-blue-900 space-y-1">
                    <p className="font-bold">Enter 6-Digit Email OTP</p>
                    <p className="text-[11px]">
                      We sent a verification code to <strong>{regForm.email}</strong> via{' '}
                      <span className="font-mono">{regDeliveryChannel}</span>.
                    </p>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">6-Digit OTP Code</label>
                    <div className="relative">
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        required
                        value={regOtp}
                        onChange={(e) => setRegOtp(e.target.value.replace(/\D/g, ''))}
                        placeholder="Enter 6-digit OTP"
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 font-mono text-base tracking-[0.35em] text-center font-bold focus:ring-2 focus:ring-gov-600 focus:outline-none"
                      />
                      <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading || regOtp.length !== 6}
                    className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold flex items-center justify-center gap-2 shadow-md"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isLoading ? 'Verifying OTP...' : 'Verify OTP & Complete Sign Up'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setRegStep('details');
                      setRegOtp('');
                      setRegTurnstileToken('');
                      setRegTurnstileReset((c) => c + 1);
                    }}
                    className="w-full py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50"
                  >
                    Back / Resend OTP
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Forgot Password Modal (Cloudflare Turnstile + Email OTP) */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-sm bg-white rounded-2xl p-6 shadow-2xl border border-slate-200 relative space-y-3 text-xs">
            <button
              onClick={() => setShowForgotModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-slate-900">Reset Password via Cloudflare OTP</h3>

            {forgotError && (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 font-semibold">
                {forgotError}
              </div>
            )}

            {forgotStep === 'email' && (
              <form onSubmit={handleForgotSendOtp} className="space-y-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Registered Email</label>
                  <input
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="you@domain.com"
                    required
                    className="w-full p-2.5 rounded-lg border border-slate-300"
                  />
                </div>
                <CloudflareTurnstileWidget
                  siteKey={cfConfig?.turnstile_site_key}
                  onVerify={(tok) => setForgotTurnstileToken(tok)}
                  onExpire={() => setForgotTurnstileToken('')}
                  resetCounter={forgotTurnstileReset}
                />
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 rounded-lg bg-gov-800 hover:bg-gov-900 text-white font-bold"
                >
                  {isLoading ? 'Sending OTP...' : 'Send Recovery OTP'}
                </button>
              </form>
            )}

            {forgotStep === 'otp' && (
              <form onSubmit={handleForgotReset} className="space-y-3">
                <p className="text-slate-600">Enter the 6-digit OTP sent to <strong>{forgotEmail}</strong> and choose a new password.</p>
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={forgotOtp}
                  onChange={(e) => setForgotOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="6-digit OTP"
                  className="w-full p-2.5 rounded-lg border border-slate-300 font-mono text-center font-bold"
                />
                <input
                  type="password"
                  minLength={6}
                  required
                  value={forgotNewPassword}
                  onChange={(e) => setForgotNewPassword(e.target.value)}
                  placeholder="New password (min 6 chars)"
                  className="w-full p-2.5 rounded-lg border border-slate-300"
                />
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                >
                  {isLoading ? 'Updating...' : 'Verify OTP & Reset Password'}
                </button>
              </form>
            )}

            {forgotStep === 'done' && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-center space-y-2">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto" />
                <p className="font-bold">Password Updated!</p>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="px-4 py-1.5 rounded-lg bg-emerald-700 text-white font-bold"
                >
                  Return to Sign In
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Cloudflare & Email OTP Delivery Configuration Modal */}
      {showEmailSetupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm">Cloudflare Turnstile & Real Email OTP Setup</h3>
                <p className="text-[11px] text-slate-300">Choose a real email sender to deliver 6-digit signup OTPs</p>
              </div>
              <button onClick={() => setShowEmailSetupModal(false)} className="text-slate-300 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEmailSetup} className="p-5 overflow-y-auto space-y-4 text-xs">
              {/* Current Status Summary */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-slate-500 font-semibold">Cloudflare Turnstile: </span>
                  <span className="font-bold text-emerald-700">
                    {cfConfig?.turnstile_mode === 'production' ? 'Production Keys Active' : 'Active (Localhost Test Mode)'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold">Email Delivery: </span>
                  <span className={`font-bold ${cfConfig?.email_configured ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {cfConfig?.email_configured ? cfConfig.email_transport.replace('_', ' ').toUpperCase() : 'Not Configured'}
                  </span>
                </div>
              </div>

              {/* Delivery Method Tabs */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Select Email OTP Delivery Method</label>
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200 font-bold">
                  <button
                    type="button"
                    onClick={() => setSetupMethodTab('gmail')}
                    className={`py-2 px-2 rounded-lg transition-colors ${
                      setupMethodTab === 'gmail' ? 'bg-white text-gov-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Gmail SMTP (Fastest)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSetupMethodTab('cloudflare')}
                    className={`py-2 px-2 rounded-lg transition-colors ${
                      setupMethodTab === 'cloudflare' ? 'bg-white text-gov-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Cloudflare Worker
                  </button>
                  <button
                    type="button"
                    onClick={() => setSetupMethodTab('resend')}
                    className={`py-2 px-2 rounded-lg transition-colors ${
                      setupMethodTab === 'resend' ? 'bg-white text-gov-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Resend API
                  </button>
                </div>
              </div>

              {/* TAB A: GMAIL / CUSTOM SMTP */}
              {setupMethodTab === 'gmail' && (
                <div className="p-3.5 rounded-2xl bg-blue-50/60 border border-blue-200 space-y-2.5">
                  <div className="font-bold text-blue-900">Gmail / SMTP Credentials (2-Minute Setup)</div>
                  <p className="text-[11px] text-blue-800 leading-relaxed">
                    Enter your Gmail address and a 16-character Google App Password (from Google Account → Security → App Passwords).
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label className="block font-bold text-slate-700 mb-1">SMTP Host</label>
                      <input
                        type="text"
                        value={setupForm.smtp_host}
                        onChange={(e) => setSetupForm({ ...setupForm, smtp_host: e.target.value })}
                        placeholder="smtp.gmail.com"
                        className="w-full p-2 rounded-lg border border-slate-300 bg-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Port</label>
                      <input
                        type="number"
                        value={setupForm.smtp_port}
                        onChange={(e) => setSetupForm({ ...setupForm, smtp_port: e.target.value })}
                        placeholder="587"
                        className="w-full p-2 rounded-lg border border-slate-300 bg-white font-mono"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Gmail / SMTP Email</label>
                      <input
                        type="email"
                        value={setupForm.smtp_user}
                        onChange={(e) => setSetupForm({ ...setupForm, smtp_user: e.target.value })}
                        placeholder="yourname@gmail.com"
                        className="w-full p-2 rounded-lg border border-slate-300 bg-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Google App Password (16 chars)</label>
                      <input
                        type="password"
                        value={setupForm.smtp_pass}
                        onChange={(e) => setSetupForm({ ...setupForm, smtp_pass: e.target.value })}
                        placeholder="abcd efgh ijkl mnop"
                        className="w-full p-2 rounded-lg border border-slate-300 bg-white font-mono"
                      />
                      <p className="text-[10px] text-amber-700 mt-0.5 font-semibold">
                        Must be a 16-char Google App Password (regular Gmail passwords are blocked by Google).
                      </p>
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Sender Display (Optional)</label>
                    <input
                      type="text"
                      value={setupForm.email_from}
                      onChange={(e) => setSetupForm({ ...setupForm, email_from: e.target.value })}
                      placeholder="AI Vahana Mitra <yourname@gmail.com>"
                      className="w-full p-2 rounded-lg border border-slate-300 bg-white font-mono"
                    />
                  </div>
                </div>
              )}

              {/* TAB B: CLOUDFLARE WORKER */}
              {setupMethodTab === 'cloudflare' && (
                <div className="p-3.5 rounded-2xl bg-orange-50/60 border border-orange-200 space-y-2.5">
                  <div className="font-bold text-orange-900">Cloudflare Email Worker Endpoint</div>
                  <p className="text-[11px] text-orange-800 leading-relaxed">
                    Deploy <span className="font-mono font-bold">cloudflare-worker/worker.js</span> via{' '}
                    <span className="font-mono">npx wrangler deploy</span> and paste your Worker URL below.
                  </p>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Cloudflare Worker URL</label>
                    <div className="flex gap-1.5">
                      <input
                        type="url"
                        value={setupForm.cf_worker_url}
                        onChange={(e) => setSetupForm({ ...setupForm, cf_worker_url: e.target.value })}
                        placeholder="https://ai-vahan-mitra-email-otp.naveenjavvadi21.workers.dev"
                        className="flex-1 p-2 rounded-lg border border-slate-300 bg-white font-mono"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setSetupForm({
                            ...setupForm,
                            cf_worker_url: 'https://ai-vahan-mitra-email-otp.naveenjavvadi21.workers.dev',
                          })
                        }
                        className="px-2.5 py-2 rounded-lg bg-orange-100 hover:bg-orange-200 text-orange-900 font-bold shrink-0"
                      >
                        Use Deployed
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Worker Secret (Optional)</label>
                    <input
                      type="password"
                      value={setupForm.cf_worker_secret}
                      onChange={(e) => setSetupForm({ ...setupForm, cf_worker_secret: e.target.value })}
                      placeholder="WORKER_SECRET set via wrangler secret put"
                      className="w-full p-2 rounded-lg border border-slate-300 bg-white font-mono"
                    />
                  </div>
                </div>
              )}

              {/* TAB C: RESEND API */}
              {setupMethodTab === 'resend' && (
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <div className="font-bold text-slate-800">Resend API Configuration</div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Resend API Key</label>
                    <input
                      type="password"
                      value={setupForm.resend_api_key}
                      onChange={(e) => setSetupForm({ ...setupForm, resend_api_key: e.target.value })}
                      placeholder="re_xxxxxxxxx"
                      className="w-full p-2 rounded-lg border border-slate-300 bg-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Verified Sender From Email</label>
                    <input
                      type="text"
                      value={setupForm.email_from}
                      onChange={(e) => setSetupForm({ ...setupForm, email_from: e.target.value })}
                      placeholder="AI Vahana Mitra <onboarding@resend.dev>"
                      className="w-full p-2 rounded-lg border border-slate-300 bg-white font-mono"
                    />
                  </div>
                </div>
              )}

              {/* Collapsible Production Cloudflare Turnstile Keys */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowAdvancedTurnstile(!showAdvancedTurnstile)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 hover:bg-slate-100 text-left font-bold text-slate-700 flex items-center justify-between"
                >
                  <span>Production Cloudflare Turnstile Keys (Optional)</span>
                  <span className="text-[10px] text-slate-500">{showAdvancedTurnstile ? 'Hide' : 'Expand'}</span>
                </button>
                {showAdvancedTurnstile && (
                  <div className="p-3.5 space-y-2 border-t border-slate-200">
                    <p className="text-[11px] text-slate-500">
                      Leave blank for built-in Cloudflare localhost test mode, or paste keys from your Cloudflare Dashboard → Turnstile.
                    </p>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Turnstile Site Key</label>
                      <input
                        type="text"
                        value={setupForm.turnstile_site_key}
                        onChange={(e) => setSetupForm({ ...setupForm, turnstile_site_key: e.target.value })}
                        placeholder="0x4AAAAAAA... (leave blank for localhost test mode)"
                        className="w-full p-2 rounded-lg border border-slate-300 bg-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Turnstile Secret Key</label>
                      <input
                        type="password"
                        value={setupForm.turnstile_secret_key}
                        onChange={(e) => setSetupForm({ ...setupForm, turnstile_secret_key: e.target.value })}
                        placeholder="0x4AAAAAAA..."
                        className="w-full p-2 rounded-lg border border-slate-300 bg-white font-mono"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Send Test Email OTP */}
              <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-2">
                <label className="block font-bold text-emerald-900">Verify Delivery (Send Test OTP)</label>
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={testEmailAddr}
                    onChange={(e) => setTestEmailAddr(e.target.value)}
                    placeholder={setupForm.smtp_user || 'Enter your email to receive a test OTP'}
                    className="flex-1 p-2 rounded-lg border border-slate-300 bg-white"
                  />
                  <button
                    type="button"
                    onClick={handleTestEmailSend}
                    disabled={testingEmail}
                    className="px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold shrink-0 flex items-center gap-1"
                  >
                    {testingEmail ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Mail className="w-3.5 h-3.5" />}
                    <span>Test OTP</span>
                  </button>
                </div>
              </div>

              {setupStatus && (
                <div className={`p-2.5 rounded-lg border font-semibold ${
                  setupStatus.success ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-700'
                }`}>
                  {setupStatus.message}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEmailSetupModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={setupSaving}
                  className="px-4 py-2 rounded-xl bg-gov-800 hover:bg-gov-900 text-white font-bold flex items-center gap-1.5"
                >
                  {setupSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>Save OTP Config</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

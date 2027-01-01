import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  ShieldCheck, 
  Lock, 
  User, 
  Building2, 
  ArrowRight, 
  Eye, 
  EyeOff, 
  AlertCircle,
  HelpCircle,
  X,
  CheckCircle2,
  UserPlus
} from 'lucide-react';

export const LoginPage = ({ onLoginSuccess }) => {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Government Authority');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage('');

    try {
      const loggedUser = await login(username.trim(), role, password);
      if (loggedUser) {
        if (onLoginSuccess) {
          if (loggedUser.role === 'Admin') onLoginSuccess('admin_dashboard');
          else if (loggedUser.role === 'Citizen') onLoginSuccess('citizen_portal');
          else onLoginSuccess('authority_dashboard');
        }
      } else {
        setErrorMessage('Authentication failed. Please verify your credentials.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
        {/* Header Ribbon */}
        <div className="bg-gov-950 text-white p-6 sm:p-8 text-center relative">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-gov-700 to-blue-500 mx-auto flex items-center justify-center text-white mb-3 shadow-lg">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold tracking-tight">AI Vahana Mitra Portal</h2>
          <p className="text-xs text-slate-300 mt-1">
            Secure Government & Citizen Infrastructure Access
          </p>
        </div>

        {/* Form Container */}
        <div className="p-6 sm:p-8">
          {errorMessage && (
            <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold flex items-center gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role Selection */}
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

            {/* Username or Email */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Username or Official ID
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your registered username or email"
                  required
                  autoComplete="username"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-slate-800 text-xs font-medium focus:ring-2 focus:ring-gov-600 focus:outline-none"
                />
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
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

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl bg-gov-800 hover:bg-gov-900 disabled:opacity-50 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 mt-2 hover:scale-[1.01] active:scale-[0.99]"
            >
              <span>{isLoading ? 'Authenticating Session...' : 'Sign In to Portal'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Registration / Account Help Footer */}
          <div className="mt-6 pt-5 border-t border-slate-200 text-center space-y-1">
            <p className="text-xs text-slate-500">
              New citizen user or need official department access?
            </p>
            <button
              type="button"
              onClick={() => setShowRegisterModal(true)}
              className="text-xs font-bold text-gov-700 hover:text-gov-900 underline underline-offset-2"
            >
              Register Account / Request Department Clearance
            </button>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-sm bg-white rounded-2xl p-6 shadow-2xl border border-slate-200 relative">
            <button
              onClick={() => { setShowForgotModal(false); setForgotSent(false); }}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-slate-900 mb-1">Reset Password</h3>
            <p className="text-xs text-slate-500 mb-4">
              Enter your registered official email address to receive secure OTP recovery instructions.
            </p>

            {forgotSent ? (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 text-center space-y-2">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto" />
                <p className="font-bold">Password Reset Link Sent!</p>
                <p className="text-[11px] text-emerald-700">
                  Please check your inbox at <strong>{forgotEmail}</strong>.
                </p>
              </div>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); setForgotSent(true); }} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Registered Email</label>
                  <input
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="name@organization.gov.in"
                    required
                    className="w-full p-2.5 rounded-lg border border-slate-300 text-slate-800 font-medium focus:ring-2 focus:ring-gov-600 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-gov-800 hover:bg-gov-900 text-white font-bold transition-colors"
                >
                  Send Recovery Link
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Register / Access Request Modal */}
      {showRegisterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-sm bg-white rounded-2xl p-6 shadow-2xl border border-slate-200 relative space-y-3 text-xs">
            <button
              onClick={() => setShowRegisterModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-blue-50 text-gov-800">
                <UserPlus className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Portal Registration</h3>
            </div>

            <p className="text-slate-600 leading-relaxed">
              <strong>Citizen Users:</strong> Instant access is available via the Citizen Portal for filing and tracking road complaints without pre-approval.
            </p>

            <p className="text-slate-600 leading-relaxed">
              <strong>PWD / NHAI / Smart City Officials:</strong> Official IDs are provisioned by your municipal department administrator with biometric / SSO credentials.
            </p>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-500">
              For system access requests, contact Smart City IT Cell at <strong className="text-slate-700">support@vahanamitra.gov.in</strong>.
            </div>

            <button
              type="button"
              onClick={() => setShowRegisterModal(false)}
              className="w-full py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

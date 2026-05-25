import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, User as UserIcon, LogIn, ArrowRight, Sparkles, Smile, ShieldAlert } from 'lucide-react';
import { api, setAuth } from '../utils/api';

interface AuthProps {
  onAuthSuccess: () => void;
  addNotification: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export default function Auth({ onAuthSuccess, addNotification }: AuthProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as { isRegister?: boolean } | null;

  const [isRegister, setIsRegister] = useState(!!state?.isRegister);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);

  // Quick Account Seed Login Handler
  const handleQuickLogin = async (presetEmail: string, presetPass: string) => {
    try {
      setIsSubmitting(true);
      const res = await api.login({ email: presetEmail, password: presetPass });
      setAuth(res.token, res.user);
      addNotification(`Welcome back, ${res.user.name}!`, 'success');
      onAuthSuccess();
      navigate('/');
    } catch (err: any) {
      addNotification(err.message || 'Preset authentication failed', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (isRegister && !name)) {
      addNotification('Please populate all required fields', 'error');
      return;
    }

    try {
      setIsSubmitting(true);
      if (isForgotPassword) {
        await api.resetPassword({ email, newPassword: password });
        addNotification('Password changed successfully! You can now log in.', 'success');
        setIsForgotPassword(false);
        setIsRegister(false);
      } else if (isRegister) {
        const res = await api.register({ name, email, password });
        setAuth(res.token, res.user);
        addNotification(`A warm welcome to BlogSphere, ${res.user.name}!`, 'success');
        onAuthSuccess();
        navigate('/');
      } else {
        const res = await api.login({ email, password });
        setAuth(res.token, res.user);
        addNotification(`Welcome back, ${res.user.name}!`, 'success');
        onAuthSuccess();
        navigate('/');
      }
    } catch (err: any) {
      addNotification(err.message || 'Operation failed. Please verify credentials.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-14rem)] flex items-center justify-center py-10 px-4">
      <div className="w-full max-w-4xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl overflow-hidden shadow-xl grid grid-cols-1 md:grid-cols-2">
        
        {/* Left Hand: Beautiful Visual Intro Deck */}
        <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 p-8 text-white flex flex-col justify-between relative overflow-hidden">
          {/* Ambient visual overlay circles */}
          <div className="absolute top-[-20%] right-[-10%] h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
          <div className="absolute bottom-[-20%] left-[-10%] h-72 w-72 rounded-full bg-indigo-500/15 blur-3xl pointer-events-none" />

          {/* Intro branding branding section */}
          <div className="space-y-4 relative z-10">
            <div className="inline-flex items-center space-x-1 px-3 py-1 bg-white/10 rounded-full border border-white/10 text-xs text-indigo-200 backdrop-blur-sm">
              <Sparkles className="h-3 w-3 text-cyan-305" />
              <span>BlogSphere Secure Shield</span>
            </div>
            
            <h2 className="font-sans font-bold text-3xl tracking-tight leading-snug">
              Join the Web's Finest Content Thinkers.
            </h2>
            <p className="text-sm text-gray-300 leading-relaxed">
              Publish structured thoughts, collaborate under threaded annotations, and read tech-driven visual guides backed with absolute 256-bit encryption.
            </p>
          </div>

          {/* Quick Preset Selector Deck */}
          <div className="mt-12 space-y-3 relative z-10">
            <h4 className="text-xs font-mono tracking-widest text-indigo-300 uppercase">Interactive Demo Profiles</h4>
            <div className="grid grid-cols-1 gap-2.5">
              <button
                onClick={() => handleQuickLogin('admin@blogsphere.com', 'admin123')}
                className="w-full flex items-center justify-between text-left p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all font-sans text-xs active:scale-95 group"
                title="Log in as master platform moderator"
              >
                <div className="flex items-center space-x-2">
                  <span className="p-1.5 rounded-lg bg-red-500/20 text-red-300">🛡️</span>
                  <div>
                    <p className="font-semibold text-white">Alexander Mercer (Admin)</p>
                    <p className="text-[10px] text-gray-400">Manage all articles, accounts & analytics</p>
                  </div>
                </div>
                <ArrowRight className="h-3 w-3 text-gray-400 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                onClick={() => handleQuickLogin('emma@blogsphere.com', 'password123')}
                className="w-full flex items-center justify-between text-left p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all font-sans text-xs active:scale-95 group"
                title="Log in as author profile"
              >
                <div className="flex items-center space-x-2">
                  <span className="p-1.5 rounded-lg bg-purple-500/20 text-purple-300">✏️</span>
                  <div>
                    <p className="font-semibold text-white">Emma Watson (Writer)</p>
                    <p className="text-[10px] text-gray-400">Write drafts, track stats & read times</p>
                  </div>
                </div>
                <ArrowRight className="h-3 w-3 text-gray-400 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                onClick={() => handleQuickLogin('reader@blogsphere.com', 'password123')}
                className="w-full flex items-center justify-between text-left p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all font-sans text-xs active:scale-95 group"
                title="Standard commenting reader account"
              >
                <div className="flex items-center space-x-2">
                  <span className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-300">💬</span>
                  <div>
                    <p className="font-semibold text-white">John Doe (Reader)</p>
                    <p className="text-[10px] text-gray-400">Read articles, bookmark & thread comments</p>
                  </div>
                </div>
                <ArrowRight className="h-3 w-3 text-gray-400 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Hand: Action Register/Login Forms Box */}
        <div className="p-8 flex flex-col justify-center space-y-6">
          <div className="space-y-1">
            <h3 className="font-sans font-bold text-2xl text-gray-950 dark:text-white">
              {isForgotPassword 
                ? 'Reset Password' 
                : (isRegister ? 'Begin Your Journey' : 'Welcome Back')}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {isForgotPassword
                ? 'Provide your email to secure immediate password override'
                : (isRegister ? 'Complete details to activate profile credentials' : 'Enter email and password to log in')}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Full Name input for registration */}
            {isRegister && !isForgotPassword && (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-widest">Full Name</label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required={isRegister}
                    placeholder="e.g. Rachel Adams"
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 pl-10 pr-4 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>
            )}

            {/* Email Address */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-widest">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 pl-10 pr-4 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* Password input */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-widest">
                  {isForgotPassword ? 'Declare New Password' : 'Password'}
                </label>
                
                {!isRegister && !isForgotPassword && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsForgotPassword(true);
                      setPassword('');
                    }}
                    className="text-[10px] text-gray-450 hover:text-indigo-600 transition-colors bg-transparent border-0 font-semibold"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 pl-10 pr-4 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* Remember Me Option */}
            {!isForgotPassword && (
              <div className="flex items-center justify-between py-1 text-xs">
                <label className="flex items-center space-x-2 text-gray-550 dark:text-gray-400 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-gray-300 dark:border-gray-800 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>Remember my authorization</span>
                </label>
              </div>
            )}

            {/* Custom reset-password warning help */}
            {isForgotPassword && (
              <p className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold bg-amber-50 dark:bg-amber-950/20 p-2.5 rounded-lg border border-amber-100">
                ⚠️ Secure Override: Specifying an email with a new password instantly commits it on our JSON sandbox database ledger.
              </p>
            )}

            {/* Submit Action */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex justify-center items-center space-x-1 py-2.5 px-4 rounded-xl bg-indigo-600 dark:bg-cyan-500 dark:text-gray-950 text-white font-bold hover:bg-indigo-700 dark:hover:bg-cyan-400 transition-all shadow shadow-indigo-200 dark:shadow-none active:scale-95 disabled:opacity-50"
            >
              <LogIn className="h-4 w-4" />
              <span>
                {isSubmitting 
                  ? 'Verifying Cryptography...' 
                  : (isForgotPassword ? 'Reset Password ledger' : (isRegister ? 'Sign Up' : 'Log In'))}
              </span>
            </button>
          </form>

          {/* Form switch toggler bottom banner */}
          <div className="border-t border-gray-100 dark:border-gray-850 pt-4 text-center text-xs text-gray-500 dark:text-gray-400">
            {isForgotPassword ? (
              <button
                onClick={() => {
                  setIsForgotPassword(false);
                  setIsRegister(false);
                }}
                className="font-bold text-indigo-600 dark:text-cyan-400 hover:underline"
              >
                Back to standard login window
              </button>
            ) : isRegister ? (
              <p>
                Have an account already?{' '}
                <button
                  onClick={() => setIsRegister(false)}
                  className="font-bold text-indigo-600 dark:text-cyan-400 hover:underline"
                >
                  Log In instead
                </button>
              </p>
            ) : (
              <p>
                Author of new articles?{' '}
                <button
                  onClick={() => setIsRegister(true)}
                  className="font-bold text-indigo-600 dark:text-cyan-400 hover:underline"
                >
                  Create an account
                </button>
              </p>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}


import React, { useState } from 'react';
import { User, Lock, Eye, EyeOff, ShieldCheck, ArrowRight, UserCheck, KeyRound } from 'lucide-react';
import { UserRole } from '../../types';
import { AuthService } from '../../services/auth';

interface LoginSectionProps {
  onLoginSuccess: (user: any) => void;
}

const LoginSection: React.FC<LoginSectionProps> = ({ onLoginSuccess }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [formData, setFormData] = useState({ username: '', role: 'Planner' as UserRole, password: '', confirmPassword: '' });
  const [error, setError] = useState<string | null>(null);

  const roles: UserRole[] = ['Planner', 'Government Official', 'Researcher', 'Student', 'Environmentalist', 'Other'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isSignUp) {
      if (formData.password !== formData.confirmPassword) {
        setError("Passwords do not match");
        return;
      }
      const res = AuthService.signUp(formData.username, formData.password, formData.role);
      if (!res.success) {
        setError(res.message);
        return;
      }
      // Auto login after sign up
      const loginRes = AuthService.login(formData.username, formData.password, formData.role);
      if (loginRes.success) onLoginSuccess(loginRes.user);
    } else {
      const res = AuthService.login(formData.username, formData.password, formData.role);
      if (res.success) {
        onLoginSuccess(res.user);
      } else {
        setError(res.message);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#040811] flex items-center justify-center p-12">
      <div className="w-full max-w-xl animate-in fade-in zoom-in-95 duration-700">
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-blue-600/10 rounded-3xl border border-blue-500/20 flex items-center justify-center mx-auto mb-8">
            <ShieldCheck className="w-10 h-10 text-blue-500" />
          </div>
          <h2 className="text-4xl font-black font-montserrat text-white mb-4">
            {isSignUp ? 'Create Node' : 'ThermaCity Node'} <span className="text-blue-500">Access</span>
          </h2>
          <p className="text-slate-500 font-medium uppercase tracking-widest text-[10px]">Secure GIS Protocol V.4.5.1</p>
        </div>

        <div className="flex gap-2 p-1.5 bg-white/5 border border-white/5 rounded-2xl mb-8">
          <button 
            onClick={() => { setIsSignUp(false); setError(null); }}
            className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${!isSignUp ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-white'}`}
          >
            Login
          </button>
          <button 
            onClick={() => { setIsSignUp(true); setError(null); }}
            className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${isSignUp ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-white'}`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-12 bg-white/5 border border-white/10 rounded-[3rem] shadow-2xl space-y-6">
          {error && (
            <div className="p-5 bg-red-900/10 border border-red-500/30 rounded-2xl text-red-500 text-[10px] font-black uppercase tracking-widest text-center">
              {error}
            </div>
          )}

          <div className="space-y-6">
            <div className="relative group">
              <label className="absolute -top-3 left-6 px-2 bg-[#040811] text-[9px] font-black text-blue-500 uppercase tracking-widest">Username</label>
              <div className="flex items-center">
                <User className="absolute left-6 w-5 h-5 text-white/20 group-focus-within:text-blue-500 transition-colors" />
                <input 
                  type="text" 
                  className="w-full bg-transparent border border-white/10 rounded-2xl py-6 pl-16 pr-6 text-white font-bold placeholder-white/5 focus:outline-none focus:border-blue-500/50 transition-all"
                  placeholder="Enter identity"
                  required
                  value={formData.username}
                  onChange={(e) => setFormData({...formData, username: e.target.value})}
                />
              </div>
            </div>

            <div className="relative group">
              <label className="absolute -top-3 left-6 px-2 bg-[#040811] text-[9px] font-black text-blue-500 uppercase tracking-widest">{isSignUp ? 'Assigned Role' : 'Login As'}</label>
              <div className="flex items-center">
                <UserCheck className="absolute left-6 w-5 h-5 text-white/20 group-focus-within:text-blue-500 transition-colors" />
                <select 
                  className="w-full bg-transparent border border-white/10 rounded-2xl py-6 pl-16 pr-6 text-white font-bold focus:outline-none focus:border-blue-500/50 transition-all appearance-none cursor-pointer"
                  value={formData.role}
                  onChange={(e) => setFormData({...formData, role: e.target.value as UserRole})}
                >
                  {roles.map(r => <option key={r} value={r} className="bg-[#040811]">{r}</option>)}
                </select>
              </div>
            </div>

            <div className="relative group">
              <label className="absolute -top-3 left-6 px-2 bg-[#040811] text-[9px] font-black text-blue-500 uppercase tracking-widest">Master Key</label>
              <div className="flex items-center">
                <Lock className="absolute left-6 w-5 h-5 text-white/20 group-focus-within:text-blue-500 transition-colors" />
                <input 
                  type={showPass ? "text" : "password"} 
                  className="w-full bg-transparent border border-white/10 rounded-2xl py-6 pl-16 pr-14 text-white font-bold placeholder-white/5 focus:outline-none focus:border-blue-500/50 transition-all"
                  placeholder="••••••••"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                />
                <button 
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-6 text-white/20 hover:text-white transition-colors"
                >
                  {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {isSignUp && (
              <div className="relative group">
                <label className="absolute -top-3 left-6 px-2 bg-[#040811] text-[9px] font-black text-blue-500 uppercase tracking-widest">Confirm Key</label>
                <div className="flex items-center">
                  <KeyRound className="absolute left-6 w-5 h-5 text-white/20 group-focus-within:text-blue-500 transition-colors" />
                  <input 
                    type={showConfirmPass ? "text" : "password"} 
                    className="w-full bg-transparent border border-white/10 rounded-2xl py-6 pl-16 pr-14 text-white font-bold placeholder-white/5 focus:outline-none focus:border-blue-500/50 transition-all"
                    placeholder="••••••••"
                    required
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                  />
                  <button 
                    type="button"
                    onClick={() => setShowConfirmPass(!showConfirmPass)}
                    className="absolute right-6 text-white/20 hover:text-white transition-colors"
                  >
                    {showConfirmPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            )}
          </div>

          <button type="submit" className="w-full py-6 bg-blue-600 rounded-2xl text-white font-black uppercase tracking-widest text-xs flex items-center justify-center gap-4 hover:bg-blue-500 hover:shadow-2xl shadow-blue-500/40 transition-all group active:scale-[0.98]">
            {isSignUp ? 'Register Network Asset' : 'Establish Secure Uplink'}
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginSection;

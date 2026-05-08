import React from 'react';
import { X, LogIn, UserPlus, Mail, Lock, AlertTriangle, RefreshCw } from 'lucide-react';

export const AuthModal = ({ 
  isOpen, 
  onClose, 
  authMode, 
  setAuthMode, 
  authEmail, 
  setAuthEmail, 
  authPassword, 
  setAuthPassword, 
  authError, 
  isAuthLoading, 
  handleAuth 
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#12122B]/90 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-[#1A1A3A] w-full max-w-md rounded-3xl p-8 border border-white/10 shadow-2xl">
        <button onClick={onClose} className="absolute top-4 right-4 p-2 text-white/40"><X className="w-6 h-6" /></button>
        <div className="mb-8 text-center">
          <div className="inline-flex p-3 bg-[#4CB2E5]/10 rounded-2xl mb-4">
            {authMode === 'login' ? <LogIn className="w-8 h-8 text-[#4CB2E5]" /> : <UserPlus className="w-8 h-8 text-[#4CB2E5]" />}
          </div>
          <h3 className="text-2xl font-bold">{authMode === 'login' ? 'Bienvenido' : 'Nueva Cuenta'}</h3>
        </div>
        <form onSubmit={handleAuth} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs text-white/50 ml-1">Correo electrónico</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
              <input 
                type="email" 
                required 
                value={authEmail} 
                onChange={(e) => setAuthEmail(e.target.value)} 
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-[#4CB2E5]" 
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs text-white/50 ml-1">Contraseña</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
              <input 
                type="password" 
                required 
                minLength={6}
                value={authPassword} 
                onChange={(e) => setAuthPassword(e.target.value)} 
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-[#4CB2E5]" 
              />
            </div>
          </div>
          {authError && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-sm p-3 rounded-xl flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              {authError}
            </div>
          )}
          <button type="submit" disabled={isAuthLoading} className="w-full bg-[#4CB2E5] text-[#12122B] font-bold py-4 rounded-xl mt-4 disabled:opacity-50 flex items-center justify-center gap-2 transition-all hover:bg-[#3ca4d6]">
            {isAuthLoading && <RefreshCw className="w-4 h-4 animate-spin" />}
            {authMode === 'login' ? 'Entrar' : 'Registrarse'}
          </button>
          <button
            type="button"
            onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
            className="w-full text-sm text-[#4CB2E5] font-medium pt-2"
          >
            {authMode === 'login' ? '¿No tienes cuenta? Regístrate' : '¿Ya tienes cuenta? Entra aquí'}
          </button>
        </form>
      </div>
    </div>
  );
};

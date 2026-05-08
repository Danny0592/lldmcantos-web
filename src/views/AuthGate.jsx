import React from 'react';
import { LogIn, UserPlus } from 'lucide-react';

export const AuthGate = ({ onLoginClick, onRegisterClick, onGuestClick }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#12122B] text-white p-8 space-y-8 animate-in fade-in duration-700">
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-[#4CB2E5]/10 rounded-full filter blur-[120px]"></div>

      <div className="z-10 flex flex-col items-center max-w-md w-full text-center space-y-8">
        <img
          src="/logo_lldm.svg"
          alt="LLDM Logo"
          className="w-40 h-auto drop-shadow-2xl mb-4"
        />

        <div className="space-y-3">
          <h2 className="text-3xl font-bold tracking-tight">Tu Himnario Digital</h2>
          <p className="text-white/60 leading-relaxed">
            Inicia sesión para sincronizar tus favoritos e historial en todos tus dispositivos.
          </p>
        </div>

        <div className="w-full space-y-3 pt-4">
          <button
            onClick={onLoginClick}
            className="w-full py-4 px-4 rounded-2xl bg-[#4CB2E5] text-[#12122B] font-bold text-lg shadow-lg hover:bg-[#3ca4d6] transition-all transform active:scale-95 flex items-center justify-center gap-2"
          >
            <LogIn className="w-5 h-5" />
            Iniciar Sesión
          </button>

          <button
            onClick={onRegisterClick}
            className="w-full py-4 px-4 rounded-2xl bg-white/5 text-white font-medium hover:bg-white/10 transition-all border border-white/10"
          >
            Crear una cuenta nueva
          </button>

          <div className="relative py-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-[#12122B] px-2 text-white/30">o también</span>
            </div>
          </div>

          <button
            onClick={onGuestClick}
            className="w-full py-3 px-4 rounded-2xl text-white/50 hover:text-white transition-colors text-sm font-medium"
          >
            Continuar como invitado
          </button>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { AlertTriangle } from 'lucide-react';

export const GuestAlert = ({ show, title, message, onClose, onRegister }) => {
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-[#12122B]/80 backdrop-blur-md" onClick={onClose}></div>
      <div className="relative bg-[#1A1A3A] w-full max-w-sm rounded-3xl p-8 border border-white/10 shadow-2xl text-center animate-in zoom-in-95 duration-200">
        <div className="inline-flex p-4 bg-orange-500/10 rounded-full mb-6">
          <AlertTriangle className="w-8 h-8 text-orange-500" />
        </div>
        <h3 className="text-xl font-bold mb-2">{title}</h3>
        <p className="text-white/60 text-sm leading-relaxed mb-8">
          {message}
        </p>
        <div className="space-y-3">
          <button
            onClick={onRegister}
            className="w-full py-3 px-4 rounded-xl bg-[#4CB2E5] text-[#12122B] font-bold"
          >
            Crear Cuenta Gratis
          </button>
          <button
            onClick={onClose}
            className="w-full py-3 px-4 rounded-xl text-white/40 text-sm font-medium"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};

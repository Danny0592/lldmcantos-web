import React from 'react';
import { ListMusic } from 'lucide-react';

export const LandingPage = ({ user, onEnter }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-[#12122B] to-[#1C1C3B] text-white p-6 relative overflow-hidden">
      {/* Decorative background circles */}
      <div className="absolute top-[-10%] left-[-10%] w-64 h-64 bg-[#4CB2E5] rounded-full mix-blend-multiply filter blur-[100px] opacity-20 animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-64 h-64 bg-[#4CB2E5] rounded-full mix-blend-multiply filter blur-[100px] opacity-20 animate-pulse" style={{ animationDelay: '2s' }}></div>

      <div className="z-10 flex flex-col items-center max-w-md w-full text-center space-y-8">
        <img
          src="/logo_lldm.svg"
          alt="LLDM Logo"
          className="w-48 h-auto drop-shadow-2xl mb-4"
        />

        <div className="space-y-4">
          <p className="text-lg text-white/70 leading-relaxed">
            {user ? `¡Hola de nuevo!` : 'Bienvenido al himnario digital.'} Explora, busca y lee partituras con la mejor experiencia.
          </p>
        </div>

        <div className="w-full pt-8">
          <button
            onClick={onEnter}
            className="group relative w-full flex justify-center py-4 px-4 border border-transparent text-lg font-medium rounded-2xl text-[#12122B] bg-[#4CB2E5] hover:bg-[#3ca4d6] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#4CB2E5] focus:ring-offset-[#12122B] transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] shadow-[0_0_20px_rgba(76,178,229,0.3)]"
          >
            <span className="absolute left-0 inset-y-0 flex items-center pl-3">
              <ListMusic className="h-6 w-6 text-[#12122B]/70 group-hover:text-[#12122B]" aria-hidden="true" />
            </span>
            Entrar al Himnario
          </button>
        </div>
      </div>

      <div className="absolute bottom-6 left-0 right-0 text-center">
        <p className="text-[10px] text-white/30 uppercase tracking-widest mb-1">
          Desarrollado por Daniel Ortiz Millan
        </p>
        <a href="mailto:dortiz.millan@gmail.com" className="text-[10px] text-white/30 hover:text-white/50 transition-colors">
          dortiz.millan@gmail.com
        </a>
      </div>
    </div>
  );
};

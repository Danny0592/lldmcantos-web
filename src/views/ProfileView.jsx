import React from 'react';
import { User, LogOut } from 'lucide-react';

export const ProfileView = ({ user, favoritesCount, historyCount, handleLogout, onLoginClick, onRegisterClick }) => {
  return (
    <div className="flex flex-col items-center p-8 space-y-8 animate-in fade-in duration-500">
      <div className="w-24 h-24 bg-[#4CB2E5]/20 rounded-full flex items-center justify-center border-2 border-[#4CB2E5]/30">
        <User className="w-12 h-12 text-[#4CB2E5]" />
      </div>

      {user ? (
        <div className="w-full max-w-md space-y-6 text-center">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold">Mi Cuenta</h2>
            <p className="text-white/60">{user.email}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
              <span className="block text-2xl font-bold text-[#4CB2E5]">{favoritesCount}</span>
              <span className="text-xs text-white/40 uppercase">Favoritos</span>
            </div>
            <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
              <span className="block text-2xl font-bold text-[#4CB2E5]">{historyCount}</span>
              <span className="text-xs text-white/40 uppercase">Vistos</span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-4 px-4 rounded-2xl bg-red-500/10 text-red-500 font-medium hover:bg-red-500/20 transition-all border border-red-500/20"
          >
            <LogOut className="w-5 h-5" />
            Cerrar Sesión
          </button>
        </div>
      ) : (
        <div className="w-full max-w-md space-y-8 text-center">
          <div className="space-y-3">
            <h2 className="text-3xl font-bold">Invitado</h2>
            <p className="text-white/60 leading-relaxed">
              Estás usando el himnario como invitado. Crea una cuenta para no perder tus favoritos.
            </p>
          </div>

          <div className="space-y-3 pt-4">
            <button
              onClick={onLoginClick}
              className="w-full py-4 px-4 rounded-2xl bg-[#4CB2E5] text-[#12122B] font-bold text-lg shadow-lg hover:bg-[#3ca4d6] transition-all"
            >
              Iniciar Sesión
            </button>
            <button
              onClick={onRegisterClick}
              className="w-full py-4 px-4 rounded-2xl bg-white/5 text-white font-medium hover:bg-white/10 transition-all border border-white/10"
            >
              Crear una cuenta
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

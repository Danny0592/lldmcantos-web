import React from 'react';
import { ListMusic, Star, Clock, User } from 'lucide-react';

export const BottomNav = ({ activeTab, setActiveTab }) => {
  return (
    <nav className="fixed bottom-0 w-full bg-[#1A1A3A] border-t border-white/10 flex justify-around items-center pb-safe pt-2 px-2 z-20">
      <button
        onClick={() => setActiveTab('cantos')}
        className={`flex flex-col items-center p-2 min-w-[80px] ${activeTab === 'cantos' ? 'text-[#4CB2E5]' : 'text-white/50'}`}
      >
        <ListMusic className="w-6 h-6 mb-1" />
        <span className="text-[10px] font-medium">Cantos</span>
      </button>

      <button
        onClick={() => setActiveTab('favoritos')}
        className={`flex flex-col items-center p-2 min-w-[80px] ${activeTab === 'favoritos' ? 'text-[#4CB2E5]' : 'text-white/50'}`}
      >
        <Star className={`w-6 h-6 mb-1 ${activeTab === 'favoritos' ? 'fill-current' : ''}`} />
        <span className="text-[10px] font-medium">Favoritos</span>
      </button>

      <button
        onClick={() => setActiveTab('historial')}
        className={`flex flex-col items-center p-2 min-w-[70px] ${activeTab === 'historial' ? 'text-[#4CB2E5]' : 'text-white/50'}`}
      >
        <Clock className="w-6 h-6 mb-1" />
        <span className="text-[10px] font-medium">Historial</span>
      </button>

      <button
        onClick={() => setActiveTab('perfil')}
        className={`flex flex-col items-center p-2 min-w-[70px] ${activeTab === 'perfil' ? 'text-[#4CB2E5]' : 'text-white/50'}`}
      >
        <User className={`w-6 h-6 mb-1 ${activeTab === 'perfil' ? 'fill-current' : ''}`} />
        <span className="text-[10px] font-medium">Perfil</span>
      </button>
    </nav>
  );
};

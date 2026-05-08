import React from 'react';
import { RefreshCw } from 'lucide-react';

export const Header = ({ onRefresh, isSyncing }) => {
  return (
    <header className="flex justify-between items-center px-4 py-3 bg-[#12122B] z-10">
      <img src="/logo_lldm.svg" alt="LLDM Logo" className="h-10" />
      <button
        onClick={onRefresh}
        disabled={isSyncing}
        className="text-[#4CB2E5] p-2 disabled:opacity-50"
      >
        <RefreshCw className={`w-6 h-6 ${isSyncing ? 'animate-spin' : ''}`} />
      </button>
    </header>
  );
};

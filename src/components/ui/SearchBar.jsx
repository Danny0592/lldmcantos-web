import React from 'react';
import { Search, X } from 'lucide-react';

export const SearchBar = ({ searchText, setSearchText }) => {
  return (
    <div className="px-4 py-2">
      <div className="flex items-center bg-white/10 rounded-lg px-3 py-2">
        <Search className="w-5 h-5 text-white/70" />
        <input
          type="text"
          placeholder="Buscar por nombre del canto..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          className="bg-transparent border-none outline-none flex-1 ml-2 text-white placeholder-white/50"
        />
        {searchText && (
          <button onClick={() => setSearchText('')}>
            <X className="w-5 h-5 text-white/70" />
          </button>
        )}
      </div>
    </div>
  );
};

import React from 'react';
import { Star } from 'lucide-react';

export const SongList = ({ groupedSongs, favorites, onToggleFavorite, onOpenSong }) => {
  return (
    <div className="pb-10">
      {Object.keys(groupedSongs).sort().map(letter => (
        <div key={letter}>
          {/* Section Header */}
          <div className="bg-[#12122B] text-[#4CB2E5] font-semibold px-4 py-2 sticky top-0 z-10 border-b border-white/5">
            {letter}
          </div>

          {/* Songs in Section */}
          <div className="flex flex-col">
            {groupedSongs[letter].map((song, idx) => {
              const isFav = favorites.includes(song.id);
              return (
                <div key={`${song.id}-${idx}`} className="flex items-center px-4 py-3 border-b border-white/10 active:bg-white/5 transition-colors">
                  <div
                    className="flex-1"
                    onClick={() => onOpenSong(song)}
                    role="button"
                  >
                    <h4 className="text-lg font-medium text-white mb-1">{song.titulo}</h4>
                    {song.categoria && (
                      <span className="text-xs bg-[#4CB2E5]/20 text-[#4CB2E5] px-2 py-0.5 rounded">
                        {song.categoria}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); onToggleFavorite(song.id); }}
                    className="p-3"
                  >
                    <Star
                      className={`w-6 h-6 ${isFav ? 'fill-yellow-400 text-yellow-400' : 'text-white/30'}`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

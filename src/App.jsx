import React, { useState, useEffect, useMemo } from 'react';
import { Search, X, Clock, Star, ListMusic, RefreshCw, AlertTriangle } from 'lucide-react';

const API_URL = 'https://lldmweb.onrender.com/canciones';

function App() {
  const [songs, setSongs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);

  const [activeTab, setActiveTab] = useState('cantos'); // cantos, favoritos, historial
  const [favorites, setFavorites] = useState([]);
  const [history, setHistory] = useState([]);

  const [selectedPDF, setSelectedPDF] = useState(null);

  const [hasEntered, setHasEntered] = useState(false);

  // Load from local storage
  useEffect(() => {
    const savedFavs = localStorage.getItem('lldmcantos_favs');
    if (savedFavs) setFavorites(JSON.parse(savedFavs));

    const savedHist = localStorage.getItem('lldmcantos_hist');
    if (savedHist) setHistory(JSON.parse(savedHist));
  }, []);

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('lldmcantos_favs', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('lldmcantos_hist', JSON.stringify(history));
  }, [history]);

  const fetchSongs = async () => {
    setIsSyncing(true);
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error('Error al conectar con el servidor');
      const data = await res.json();

      // Clean and normalize data
      const cleanedData = data.map(song => ({
        ...song,
        id: song.id || song.titulo,
        firstLetter: (song.titulo.charAt(0) || '').toUpperCase()
      }));

      setSongs(cleanedData);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    fetchSongs();
  }, []);

  const allCategories = useMemo(() => {
    const cats = new Set(songs.map(s => s.categoria).filter(Boolean));
    return Array.from(cats).sort();
  }, [songs]);

  const toggleFavorite = (songId) => {
    setFavorites(prev =>
      prev.includes(songId)
        ? prev.filter(id => id !== songId)
        : [...prev, songId]
    );
  };

  const openSong = (song) => {
    // Add to history
    setHistory(prev => {
      const newHist = prev.filter(id => id !== song.id);
      return [song.id, ...newHist].slice(0, 50); // keep last 50
    });

    // Open PDF
    setSelectedPDF({
      url: song.url,
      titulo: song.titulo
    });
  };

  // Filter songs
  const filteredSongs = useMemo(() => {
    let filtered = songs;

    if (activeTab === 'favoritos') {
      filtered = filtered.filter(s => favorites.includes(s.id));
    } else if (activeTab === 'historial') {
      // Keep history order
      const historySongs = history.map(id => songs.find(s => s.id === id)).filter(Boolean);
      filtered = historySongs;
    }

    if (activeTab === 'cantos' && selectedCategory) {
      filtered = filtered.filter(s => s.categoria === selectedCategory);
    }

    if (searchText) {
      const lowerSearch = searchText.toLowerCase();
      filtered = filtered.filter(s =>
        s.titulo.toLowerCase().includes(lowerSearch)
      );
    }

    return filtered;
  }, [songs, activeTab, selectedCategory, searchText, favorites, history]);

  // Group by letter for 'cantos' tab only (or favorites if sorted)
  const groupedSongs = useMemo(() => {
    if (activeTab === 'historial') return { 'Recientes': filteredSongs };

    const groups = {};
    filteredSongs.forEach(song => {
      const letter = song.firstLetter || '#';
      if (!groups[letter]) groups[letter] = [];
      groups[letter].push(song);
    });

    // Sort songs within groups
    Object.keys(groups).forEach(key => {
      groups[key].sort((a, b) => a.titulo.localeCompare(b.titulo));
    });

    return groups;
  }, [filteredSongs, activeTab]);

  if (!hasEntered) {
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
            <h1 className="text-4xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
              LldmCantos
            </h1>
            <p className="text-lg text-white/70 leading-relaxed">
              Bienvenido a tu himnario digital. Explora, busca y lee partituras desde cualquier dispositivo con la misma experiencia de la aplicación oficial.
            </p>
          </div>

          <div className="w-full pt-8">
            <button
              onClick={() => setHasEntered(true)}
              className="group relative w-full flex justify-center py-4 px-4 border border-transparent text-lg font-medium rounded-2xl text-[#12122B] bg-[#4CB2E5] hover:bg-[#3ca4d6] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#4CB2E5] focus:ring-offset-[#12122B] transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] shadow-[0_0_20px_rgba(76,178,229,0.3)]"
            >
              <span className="absolute left-0 inset-y-0 flex items-center pl-3">
                <ListMusic className="h-6 w-6 text-[#12122B]/70 group-hover:text-[#12122B]" aria-hidden="true" />
              </span>
              Entrar al Himnario
            </button>
          </div>

          <div className="pt-8 flex gap-4 text-white/40 justify-center">
            <div className="flex flex-col items-center">
              <Search className="w-5 h-5 mb-1" />
              <span className="text-xs">Búsqueda rápida</span>
            </div>
            <div className="flex flex-col items-center">
              <Star className="w-5 h-5 mb-1" />
              <span className="text-xs">Favoritos offline</span>
            </div>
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
  }

  return (
    <div className="flex flex-col h-screen bg-[#12122B] text-white overflow-hidden">
      {/* Header */}
      <header className="flex justify-between items-center px-4 py-3 bg-[#12122B] z-10">
        <img src="/logo_lldm.svg" alt="LLDM Logo" className="h-10" />
        <button
          onClick={fetchSongs}
          disabled={isSyncing}
          className="text-[#4CB2E5] p-2 disabled:opacity-50"
        >
          <RefreshCw className={`w-6 h-6 ${isSyncing ? 'animate-spin' : ''}`} />
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-20 relative">
        {/* Search Bar */}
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

        {/* Categories Carousel (Only in Cantos tab) */}
        {activeTab === 'cantos' && (
          <div className="overflow-x-auto whitespace-nowrap px-4 py-2 no-scrollbar">
            <div className="flex gap-3">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${selectedCategory === null
                  ? 'bg-[#4CB2E5] text-white'
                  : 'bg-[#4CB2E5]/10 text-[#4CB2E5]'
                  }`}
              >
                Todas ({songs.length})
              </button>
              {allCategories.map(cat => {
                const count = songs.filter(s => s.categoria === cat).length;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors flex items-center gap-1 ${selectedCategory === cat
                      ? 'bg-[#4CB2E5] text-white'
                      : 'bg-[#4CB2E5]/10 text-[#4CB2E5]'
                      }`}
                  >
                    {cat} <span className="text-[10px] opacity-70">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* State Indicators */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center h-64">
            <RefreshCw className="w-8 h-8 text-[#4CB2E5] animate-spin mb-4" />
            <p className="text-white/80">Cargando canciones...</p>
          </div>
        )}

        {!isLoading && error && songs.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 px-6 text-center">
            <AlertTriangle className="w-12 h-12 text-orange-500 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Error</h3>
            <p className="text-white/80 mb-6">{error}</p>
            <button
              onClick={fetchSongs}
              className="bg-[#4CB2E5] text-white px-6 py-2 rounded-lg font-medium"
            >
              Reintentar
            </button>
          </div>
        )}

        {!isLoading && filteredSongs.length === 0 && !error && (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <p className="text-white/60">No se encontraron canciones.</p>
          </div>
        )}

        {/* Song List */}
        {!isLoading && filteredSongs.length > 0 && (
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
                          onClick={() => openSong(song)}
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
                          onClick={(e) => { e.stopPropagation(); toggleFavorite(song.id); }}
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
        )}
      </main>

      {/* Bottom Navigation */}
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
          className={`flex flex-col items-center p-2 min-w-[80px] ${activeTab === 'historial' ? 'text-[#4CB2E5]' : 'text-white/50'}`}
        >
          <Clock className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-medium">Historial</span>
        </button>
      </nav>

      {/* Sync Overlay */}
      {isSyncing && !isLoading && (
        <div className="fixed bottom-20 right-4 bg-[#4CB2E5] text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2 z-30 animate-pulse">
          <RefreshCw className="w-4 h-4 animate-spin" />
          <span className="text-sm font-medium">Sincronizando...</span>
        </div>
      )}

      {/* PDF Viewer Modal */}
      {selectedPDF && (
        <div className="fixed inset-0 bg-black z-50 flex flex-col">
          <div className="bg-[#12122B] flex items-center px-4 py-3 border-b border-white/10">
            <button
              onClick={() => setSelectedPDF(null)}
              className="text-[#4CB2E5] flex items-center gap-1 font-medium"
            >
              <span>Cerrar</span>
            </button>
            <h2 className="flex-1 text-center text-white font-medium truncate px-4">
              {selectedPDF.titulo}
            </h2>
            <div className="w-16"></div> {/* Spacer for centering */}
          </div>

          <div className="flex-1 bg-white relative">
            <iframe
              src={selectedPDF.url}
              className="absolute inset-0 w-full h-full border-none"
              title={selectedPDF.titulo}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

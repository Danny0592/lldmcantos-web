import React, { useState, useEffect, useMemo } from 'react';
import { Search, X, Clock, Star, ListMusic, RefreshCw, AlertTriangle, User, LogIn, LogOut, Mail, Lock, UserPlus } from 'lucide-react';
import { auth, db } from './firebase';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  arrayUnion,
  arrayRemove
} from 'firebase/firestore';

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
  const [isGuest, setIsGuest] = useState(false);
  const [showGuestAlert, setShowGuestAlert] = useState(false);
  const [guestAlertData, setGuestAlertData] = useState({ title: '', message: '' });

  // Track guest PDF views
  const [guestPDFViews, setGuestPDFViews] = useState(() => {
    return parseInt(localStorage.getItem('lldmcantos_guest_views') || '0', 10);
  });

  // Firebase Auth State
  const [user, setUser] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // login, register
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  // Load from local storage
  useEffect(() => {
    const savedHist = localStorage.getItem('lldmcantos_hist');
    if (savedHist) setHistory(JSON.parse(savedHist));
  }, []);

  // Firebase Auth Observer
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        fetchUserData(currentUser.uid);
      } else {
        // If logged out, load from local storage
        const savedFavs = localStorage.getItem('lldmcantos_favs');
        if (savedFavs) setFavorites(JSON.parse(savedFavs));
      }
    });
    return () => unsubscribe();
  }, []);

  const fetchUserData = async (uid) => {
    try {
      const userDoc = await getDoc(doc(db, 'users', uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        if (data.favorites) setFavorites(data.favorites);
        if (data.history) setHistory(data.history);
      } else {
        // Create initial doc if it doesn't exist
        await setDoc(doc(db, 'users', uid), {
          favorites: favorites,
          history: history
        });
      }
    } catch (err) {
      console.error("Error fetching user data:", err);
    }
  };

  // Save to local storage (Backup)
  useEffect(() => {
    localStorage.setItem('lldmcantos_favs', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('lldmcantos_hist', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('lldmcantos_guest_views', guestPDFViews.toString());
  }, [guestPDFViews]);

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

  const toggleFavorite = async (songId) => {
    const isAdding = !favorites.includes(songId);

    // Guest restriction: Limit to 3 favorites
    if (!user && isGuest && isAdding && favorites.length >= 5) {
      setGuestAlertData({
        title: 'Límite alcanzado',
        message: 'Como invitado solo puedes guardar 3 favoritos. ¡Crea una cuenta para guardar todos los que quieras!'
      });
      setShowGuestAlert(true);
      return;
    }

    setFavorites(prev =>
      isAdding
        ? [...prev, songId]
        : prev.filter(id => id !== songId)
    );

    // Sync with Firebase if logged in
    if (user) {
      try {
        const userRef = doc(db, 'users', user.uid);
        await updateDoc(userRef, {
          favorites: isAdding ? arrayUnion(songId) : arrayRemove(songId)
        });
      } catch (err) {
        console.error("Error syncing favorite:", err);
      }
    }
  };

  const openSong = async (song) => {
    // Guest restriction: Limit to 5 PDF views
    if (!user && isGuest) {
      if (guestPDFViews >= 5) {
        setGuestAlertData({
          title: 'Límite de vistas alcanzado',
          message: 'Como invitado solo puedes ver 5 partituras en total. ¡Crea tu cuenta gratis para verlas todas!'
        });
        setShowGuestAlert(true);
        return;
      } else {
        setGuestPDFViews(prev => prev + 1);
      }
    }

    // Add to history
    const newHistItem = song.id;
    setHistory(prev => {
      const newHist = prev.filter(id => id !== newHistItem);
      return [newHistItem, ...newHist].slice(0, 50); // keep last 50
    });

    // Sync history with Firebase if logged in
    if (user) {
      try {
        const userRef = doc(db, 'users', user.uid);
        // Simplified history sync: just add to array (can grow large, but okay for now)
        await updateDoc(userRef, {
          history: arrayUnion(newHistItem)
        });
      } catch (err) {
        console.error("Error syncing history:", err);
      }
    }

    // Open PDF
    setSelectedPDF({
      url: song.url,
      titulo: song.titulo
    });
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    setIsAuthLoading(true);
    try {
      if (authMode === 'login') {
        await signInWithEmailAndPassword(auth, authEmail, authPassword);
      } else {
        await createUserWithEmailAndPassword(auth, authEmail, authPassword);
      }
      setAuthModalOpen(false);
      setAuthEmail('');
      setAuthPassword('');
    } catch (err) {
      setAuthError(err.message.replace('Firebase:', ''));
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setFavorites([]); // Clear on logout or reload from local storage
    setHistory([]);
    setActiveTab('cantos');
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

  // FLOW 1: Auth Gate (Login / Register / Guest)
  if (!user && !isGuest) {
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
              onClick={() => { setAuthMode('login'); setAuthModalOpen(true); }}
              className="w-full py-4 px-4 rounded-2xl bg-[#4CB2E5] text-[#12122B] font-bold text-lg shadow-lg hover:bg-[#3ca4d6] transition-all transform active:scale-95 flex items-center justify-center gap-2"
            >
              <LogIn className="w-5 h-5" />
              Iniciar Sesión
            </button>

            <button
              onClick={() => { setAuthMode('register'); setAuthModalOpen(true); }}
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
              onClick={() => {
                setIsGuest(true);
                setGuestAlertData({
                  title: 'Modo Invitado',
                  message: 'Bienvenido. Recuerda que como invitado no podrás ver partituras ni guardar más de 3 favoritos.'
                });
                setShowGuestAlert(true);
              }}
              className="w-full py-3 px-4 rounded-2xl text-white/50 hover:text-white transition-colors text-sm font-medium"
            >
              Continuar como invitado
            </button>
          </div>
        </div>

        {/* Auth Modal inside Gate */}
        {authModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-[#12122B]/90 backdrop-blur-sm" onClick={() => setAuthModalOpen(false)}></div>
            <div className="relative bg-[#1A1A3A] w-full max-w-md rounded-3xl p-8 border border-white/10 shadow-2xl">
              <button onClick={() => setAuthModalOpen(false)} className="absolute top-4 right-4 p-2 text-white/40"><X className="w-6 h-6" /></button>
              <div className="mb-8 text-center">
                <div className="inline-flex p-3 bg-[#4CB2E5]/10 rounded-2xl mb-4">
                  {authMode === 'login' ? <LogIn className="w-8 h-8 text-[#4CB2E5]" /> : <UserPlus className="w-8 h-8 text-[#4CB2E5]" />}
                </div>
                <h3 className="text-2xl font-bold">{authMode === 'login' ? 'Bienvenido' : 'Nueva Cuenta'}</h3>
              </div>
              <form onSubmit={handleAuth} className="space-y-4">
                <div className="space-y-1"><label className="text-xs text-white/50 ml-1">Correo</label>
                  <input type="email" required value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 outline-none focus:border-[#4CB2E5]" /></div>
                <div className="space-y-1"><label className="text-xs text-white/50 ml-1">Contraseña</label>
                  <input type="password" required value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 outline-none focus:border-[#4CB2E5]" /></div>
                {authError && <div className="text-red-400 text-xs text-center">{authError}</div>}
                <button type="submit" disabled={isAuthLoading} className="w-full bg-[#4CB2E5] text-[#12122B] font-bold py-4 rounded-xl mt-4 disabled:opacity-50 flex items-center justify-center gap-2">
                  {isAuthLoading && <RefreshCw className="w-4 h-4 animate-spin" />}
                  {authMode === 'login' ? 'Entrar' : 'Registrarse'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // FLOW 2: Landing Page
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
              {user ? `¡Hola de nuevo!` : 'Bienvenido al himnario digital.'} Explora, busca y lee partituras con la mejor experiencia.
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

        {/* Song List (Normal tabs) */}
        {(activeTab === 'cantos' || activeTab === 'favoritos' || activeTab === 'historial') && !isLoading && filteredSongs.length > 0 && (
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

        {/* Profile Tab */}
        {activeTab === 'perfil' && (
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
                    <span className="block text-2xl font-bold text-[#4CB2E5]">{favorites.length}</span>
                    <span className="text-xs text-white/40 uppercase">Favoritos</span>
                  </div>
                  <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                    <span className="block text-2xl font-bold text-[#4CB2E5]">{history.length}</span>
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
                    onClick={() => { setIsGuest(false); setAuthMode('login'); setAuthModalOpen(true); }}
                    className="w-full py-4 px-4 rounded-2xl bg-[#4CB2E5] text-[#12122B] font-bold text-lg shadow-lg hover:bg-[#3ca4d6] transition-all"
                  >
                    Iniciar Sesión
                  </button>
                  <button
                    onClick={() => { setIsGuest(false); setAuthMode('register'); setAuthModalOpen(true); }}
                    className="w-full py-4 px-4 rounded-2xl bg-white/5 text-white font-medium hover:bg-white/10 transition-all border border-white/10"
                  >
                    Crear una cuenta
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Auth Modal (duplicated for convenience or we can keep the logic) */}
      {authModalOpen && activeTab === 'perfil' && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#12122B]/80 backdrop-blur-md" onClick={() => setAuthModalOpen(false)}></div>

          <div className="relative bg-[#1A1A3A] w-full max-w-md rounded-3xl p-8 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setAuthModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-white/40 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="mb-8 text-center">
              <div className="inline-flex p-3 bg-[#4CB2E5]/10 rounded-2xl mb-4">
                {authMode === 'login' ? <LogIn className="w-8 h-8 text-[#4CB2E5]" /> : <UserPlus className="w-8 h-8 text-[#4CB2E5]" />}
              </div>
              <h3 className="text-2xl font-bold">
                {authMode === 'login' ? 'Bienvenido de nuevo' : 'Crear nueva cuenta'}
              </h3>
            </div>

            <form onSubmit={handleAuth} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-white/60 ml-1">Correo electrónico</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-[#4CB2E5] focus:bg-white/10 transition-all"
                    placeholder="ejemplo@correo.com"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-white/60 ml-1">Contraseña</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-[#4CB2E5] focus:bg-white/10 transition-all"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {authError && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-sm p-3 rounded-xl flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={isAuthLoading}
                className="w-full bg-[#4CB2E5] text-[#12122B] font-bold py-4 rounded-2xl mt-4 hover:bg-[#3ca4d6] disabled:opacity-50 transition-all flex items-center justify-center gap-2"
              >
                {isAuthLoading && <RefreshCw className="w-5 h-5 animate-spin" />}
                {authMode === 'login' ? 'Iniciar Sesión' : 'Registrarse'}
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
      )}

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

      {/* Guest Restriction Alert Modal */}
      {showGuestAlert && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-[#12122B]/80 backdrop-blur-md" onClick={() => setShowGuestAlert(false)}></div>
          <div className="relative bg-[#1A1A3A] w-full max-w-sm rounded-3xl p-8 border border-white/10 shadow-2xl text-center animate-in zoom-in-95 duration-200">
            <div className="inline-flex p-4 bg-orange-500/10 rounded-full mb-6">
              <AlertTriangle className="w-8 h-8 text-orange-500" />
            </div>
            <h3 className="text-xl font-bold mb-2">{guestAlertData.title}</h3>
            <p className="text-white/60 text-sm leading-relaxed mb-8">
              {guestAlertData.message}
            </p>
            <div className="space-y-3">
              <button
                onClick={() => {
                  setShowGuestAlert(false);
                  setAuthMode('register');
                  setAuthModalOpen(true);
                  setActiveTab('perfil');
                }}
                className="w-full py-3 px-4 rounded-xl bg-[#4CB2E5] text-[#12122B] font-bold"
              >
                Crear Cuenta Gratis
              </button>
              <button
                onClick={() => setShowGuestAlert(false)}
                className="w-full py-3 px-4 rounded-xl text-white/40 text-sm font-medium"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}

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

/**
 * Aplicación principal de LldmCantos.
 *
 * Este componente gestiona el flujo global de la aplicación:
 *   1. AuthGate – pantalla de acceso (login, registro, invitado).
 *   2. LandingPage – bienvenida después de entrar.
 *   3. Vista principal con buscador, categorías, lista de cantos y PDF.
 *
 * Utiliza hooks personalizados para la lógica de autenticación,
 * obtención de canciones y sincronización de datos del usuario.
 */
/**
 * Archivo: src/App.jsx
 * Descripción: Componente raíz de la aplicación LldmCantos.
 * Gestiona el flujo global: AuthGate → LandingPage → Vista principal.
 * Utiliza hooks personalizados para autenticación, obtención de canciones y datos del usuario.
 */
/**
 * Archivo: src/App.jsx
 * Descripción: Componente raíz que orquesta el flujo de la aplicación LldmCantos.
 * Gestiona la navegación entre AuthGate, LandingPage y la vista principal.
 * Utiliza hooks personalizados para autenticación, gestión de canciones y datos de usuario.
 */
import React, { useState, useMemo, useEffect } from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';

// Hooks
import { useAuth } from './hooks/useAuth';
import { useSongs } from './hooks/useSongs';
import { useUserData } from './hooks/useUserData';

// Components
import { Header } from './components/layout/Header';
import { BottomNav } from './components/layout/BottomNav';
import { SearchBar } from './components/ui/SearchBar';
import { SongList } from './components/songs/SongList';
import { PdfViewer } from './components/songs/PdfViewer';
import { AuthModal } from './components/auth/AuthModal';
import { GuestAlert } from './components/ui/GuestAlert';

// Views
import { AuthGate } from './views/AuthGate';
import { LandingPage } from './views/LandingPage';
import { ProfileView } from './views/ProfileView';

function App() {
  // Global State
  const [activeTab, setActiveTab] = useState('cantos'); // cantos, favoritos, historial
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);

  const [hasEntered, setHasEntered] = useState(false);
  const [isGuest, setIsGuest] = useState(false);

  const [selectedPDF, setSelectedPDF] = useState(null);
  const [showGuestAlert, setShowGuestAlert] = useState(false);
  const [guestAlertData, setGuestAlertData] = useState({ title: '', message: '' });

  // Guest PDF tracking
  const [guestPDFViews, setGuestPDFViews] = useState(() => {
    return parseInt(localStorage.getItem('lldmcantos_guest_views') || '0', 10);
  });

  useEffect(() => {
    localStorage.setItem('lldmcantos_guest_views', guestPDFViews.toString());
  }, [guestPDFViews]);

  // Auth UI state (shared between Gate and Profile)
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');

  // Custom Hooks
  const { user, authError, isAuthLoading, login, register, logout, setAuthError } = useAuth();
  const { songs, isLoading, error, isSyncing, fetchSongs, allCategories } = useSongs();
  const { favorites, history, addFavorite, removeFavorite, addToHistory, clearData } = useUserData(user);

  // Derived State (Filtering and Grouping)
  const filteredSongs = useMemo(() => {
    let filtered = songs;

    if (activeTab === 'favoritos') {
      filtered = filtered.filter(s => favorites.includes(s.id));
    } else if (activeTab === 'historial') {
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

  const groupedSongs = useMemo(() => {
    if (activeTab === 'historial') return { 'Recientes': filteredSongs };

    const groups = {};
    filteredSongs.forEach(song => {
      const letter = song.firstLetter || '#';
      if (!groups[letter]) groups[letter] = [];
      groups[letter].push(song);
    });

    Object.keys(groups).forEach(key => {
      groups[key].sort((a, b) => a.titulo.localeCompare(b.titulo));
    });
    return groups;
  }, [filteredSongs, activeTab]);

  // Actions
  /**
 * Maneja el envío del formulario de autenticación.
 * @param {Event} e Evento del formulario.
 * @returns {Promise<void>} Promesa que se resuelve al completar el login o registro.
 */
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    const success = authMode === 'login'
      ? await login(authEmail, authPassword)
      : await register(authEmail, authPassword);

    if (success) {
      setAuthModalOpen(false);
      setAuthEmail('');
      setAuthPassword('');
      setIsGuest(false);
    }
  };

  /**
   * Cierra la sesión del usuario y limpia los datos locales.
   */
  const handleLogout = async () => {
    await logout();
    clearData();
    setActiveTab('cantos');
  };

  const handleToggleFavorite = async (songId) => {
    const isAdding = !favorites.includes(songId);

    if (!user && isGuest && isAdding && favorites.length >= 5) {
      setGuestAlertData({
        title: 'Límite alcanzado',
        message: 'Como invitado solo puedes guardar 5 favoritos. ¡Crea una cuenta para guardar todos los que quieras!'
      });
      setShowGuestAlert(true);
      return;
    }

    if (isAdding) addFavorite(songId);
    else removeFavorite(songId);
  };

  const handleOpenSong = async (song) => {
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

    addToHistory(song.id);
    setSelectedPDF({ url: song.url, titulo: song.titulo });
  };

  // FLOW 1: Auth Gate
  if (!user && !isGuest) {
    return (
      <>
        <AuthGate
          onLoginClick={() => { setAuthMode('login'); setAuthModalOpen(true); setAuthError(''); }}
          onRegisterClick={() => { setAuthMode('register'); setAuthModalOpen(true); setAuthError(''); }}
          onGuestClick={() => {
            setIsGuest(true);
            setGuestAlertData({
              title: 'Modo Invitado',
              message: 'Bienvenido. Recuerda que como invitado no podrás ver partituras ni guardar más de 5 favoritos.'
            });
            setShowGuestAlert(true);
          }}
        />
        <AuthModal
          isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)}
          authMode={authMode} setAuthMode={setAuthMode}
          authEmail={authEmail} setAuthEmail={setAuthEmail}
          authPassword={authPassword} setAuthPassword={setAuthPassword}
          authError={authError} isAuthLoading={isAuthLoading} handleAuth={handleAuthSubmit}
        />
      </>
    );
  }

  // FLOW 2: Landing Page
  if (!hasEntered) {
    return (
      <LandingPage
        user={user}
        onEnter={() => setHasEntered(true)}
      />
    );
  }

  // FLOW 3: Main Application
  return (
    <div className="flex flex-col h-screen bg-[#12122B] text-white overflow-hidden">
      <Header onRefresh={fetchSongs} isSyncing={isSyncing} />

      <main className="flex-1 overflow-y-auto pb-20 relative">
        <SearchBar searchText={searchText} setSearchText={setSearchText} />

        {/* Categories Carousel */}
        {activeTab === 'cantos' && (
          <div className="overflow-x-auto whitespace-nowrap px-4 py-2 no-scrollbar">
            <div className="flex gap-3">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${selectedCategory === null ? 'bg-[#4CB2E5] text-white' : 'bg-[#4CB2E5]/10 text-[#4CB2E5]'}`}
              >
                Todas ({songs.length})
              </button>
              {allCategories.map(cat => {
                const count = songs.filter(s => s.categoria === cat).length;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors flex items-center gap-1 ${selectedCategory === cat ? 'bg-[#4CB2E5] text-white' : 'bg-[#4CB2E5]/10 text-[#4CB2E5]'}`}
                  >
                    {cat} <span className="text-[10px] opacity-70">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Indicators */}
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
            <button onClick={fetchSongs} className="bg-[#4CB2E5] text-white px-6 py-2 rounded-lg font-medium">Reintentar</button>
          </div>
        )}

        {!isLoading && filteredSongs.length === 0 && !error && (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <p className="text-white/60">No se encontraron canciones.</p>
          </div>
        )}

        {/* Tab Views */}
        {activeTab !== 'perfil' && !isLoading && filteredSongs.length > 0 && (
          <SongList
            groupedSongs={groupedSongs}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onOpenSong={handleOpenSong}
          />
        )}

        {activeTab === 'perfil' && (
          <ProfileView
            user={user}
            favoritesCount={favorites.length}
            historyCount={history.length}
            handleLogout={handleLogout}
            onLoginClick={() => { setAuthMode('login'); setAuthModalOpen(true); setAuthError(''); }}
            onRegisterClick={() => { setAuthMode('register'); setAuthModalOpen(true); setAuthError(''); }}
          />
        )}
      </main>

      {/* Global Modals & Overlays */}
      <AuthModal
        isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)}
        authMode={authMode} setAuthMode={setAuthMode}
        authEmail={authEmail} setAuthEmail={setAuthEmail}
        authPassword={authPassword} setAuthPassword={setAuthPassword}
        authError={authError} isAuthLoading={isAuthLoading} handleAuth={handleAuthSubmit}
      />

      <GuestAlert
        show={showGuestAlert} title={guestAlertData.title} message={guestAlertData.message}
        onClose={() => setShowGuestAlert(false)}
        onRegister={() => {
          setShowGuestAlert(false);
          setAuthMode('register');
          setAuthModalOpen(true);
          setAuthError('');
          setActiveTab('perfil');
        }}
      />

      <PdfViewer pdf={selectedPDF} onClose={() => setSelectedPDF(null)} />

      {isSyncing && !isLoading && (
        <div className="fixed bottom-20 right-4 bg-[#4CB2E5] text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2 z-30 animate-pulse">
          <RefreshCw className="w-4 h-4 animate-spin" />
          <span className="text-sm font-medium">Sincronizando...</span>
        </div>
      )}

      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}

export default App;

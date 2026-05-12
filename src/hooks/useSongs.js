import { useState, useEffect, useMemo, useRef } from 'react';

const API_URL = 'https://lldmweb.onrender.com/canciones';
const STATIC_SONGS_URL = '/canciones.json';
const SONGS_CACHE_KEY = 'lldmcantos_songs_cache';
const SONGS_REQUEST_TIMEOUT = 90000;
const STATIC_SONGS_REQUEST_TIMEOUT = 10000;

const getCachedSongs = () => {
  try {
    const cachedSongs = localStorage.getItem(SONGS_CACHE_KEY);
    const parsedSongs = cachedSongs ? JSON.parse(cachedSongs) : [];
    return Array.isArray(parsedSongs) ? parsedSongs : [];
  } catch {
    return [];
  }
};

const saveCachedSongs = (songs) => {
  try {
    localStorage.setItem(SONGS_CACHE_KEY, JSON.stringify(songs));
  } catch {
    // The list can still render even if localStorage is unavailable or full.
  }
};

const cleanSongs = (data) => data.map(song => ({
  ...song,
  id: song.id || song.titulo,
  firstLetter: (song.titulo.charAt(0) || '').toUpperCase()
}));

const requestSongs = async (url = API_URL, timeout = SONGS_REQUEST_TIMEOUT) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error('Error al conectar con el servidor');

    const data = await res.json();
    return cleanSongs(data);
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('No se pudo conectar con el servidor de canciones. Intenta de nuevo.', { cause: err });
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
};

export const useSongs = () => {
  const [songs, setSongs] = useState(() => getCachedSongs());
  const [isLoading, setIsLoading] = useState(() => songs.length === 0);
  const [error, setError] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const hasCachedSongs = useRef(songs.length > 0);

  const fetchSongs = async () => {
    setIsSyncing(true);
    try {
      const cleanedData = await requestSongs();

      setSongs(cleanedData);
      saveCachedSongs(cleanedData);
      setError(null);
    } catch (err) {
      setError(songs.length === 0 ? err.message : null);
    } finally {
      setIsLoading(false);
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    const loadSongs = async () => {
      let hasSongs = hasCachedSongs.current;

      if (!hasSongs) {
        try {
          const staticSongs = await requestSongs(STATIC_SONGS_URL, STATIC_SONGS_REQUEST_TIMEOUT);
          setSongs(staticSongs);
          saveCachedSongs(staticSongs);
          setError(null);
          hasSongs = true;
        } catch {
          // If the static backup is unavailable, fall back to the remote API below.
        } finally {
          setIsLoading(false);
        }
      }

      setIsSyncing(true);
      try {
        const remoteSongs = await requestSongs();
        setSongs(remoteSongs);
        saveCachedSongs(remoteSongs);
        setError(null);
      } catch (err) {
        setError(hasSongs ? null : err.message);
      } finally {
        setIsLoading(false);
        setIsSyncing(false);
      }
    };

    loadSongs();
  }, []);

  const allCategories = useMemo(() => {
    const cats = new Set(songs.map(s => s.categoria).filter(Boolean));
    return Array.from(cats).sort();
  }, [songs]);

  return { songs, isLoading, error, isSyncing, fetchSongs, allCategories };
};

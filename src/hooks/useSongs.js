import { useState, useEffect, useMemo, useRef } from 'react';

const API_URL = 'https://lldmweb.onrender.com/canciones';
const SONGS_CACHE_KEY = 'lldmcantos_songs_cache';

const getCachedSongs = () => {
  try {
    const cachedSongs = localStorage.getItem(SONGS_CACHE_KEY);
    return cachedSongs ? JSON.parse(cachedSongs) : [];
  } catch {
    return [];
  }
};

const cleanSongs = (data) => data.map(song => ({
  ...song,
  id: song.id || song.titulo,
  firstLetter: (song.titulo.charAt(0) || '').toUpperCase()
}));

const requestSongs = async () => {
  const res = await fetch(API_URL);
  if (!res.ok) throw new Error('Error al conectar con el servidor');

  const data = await res.json();
  return cleanSongs(data);
};

export const useSongs = () => {
  const [songs, setSongs] = useState(getCachedSongs);
  const [isLoading, setIsLoading] = useState(() => getCachedSongs().length === 0);
  const [error, setError] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const hasCachedSongs = useRef(songs.length > 0);

  const fetchSongs = async () => {
    setIsSyncing(true);
    try {
      const cleanedData = await requestSongs();

      setSongs(cleanedData);
      localStorage.setItem(SONGS_CACHE_KEY, JSON.stringify(cleanedData));
      setError(null);
    } catch (err) {
      setError(songs.length === 0 ? err.message : null);
    } finally {
      setIsLoading(false);
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    requestSongs()
      .then(cleanedData => {
        setSongs(cleanedData);
        localStorage.setItem(SONGS_CACHE_KEY, JSON.stringify(cleanedData));
        setError(null);
      })
      .catch(err => {
        setError(hasCachedSongs.current ? null : err.message);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const allCategories = useMemo(() => {
    const cats = new Set(songs.map(s => s.categoria).filter(Boolean));
    return Array.from(cats).sort();
  }, [songs]);

  return { songs, isLoading, error, isSyncing, fetchSongs, allCategories };
};

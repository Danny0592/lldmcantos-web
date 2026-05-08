import { useState, useEffect, useMemo } from 'react';

const API_URL = 'https://lldmweb.onrender.com/canciones';

export const useSongs = () => {
  const [songs, setSongs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const fetchSongs = async () => {
    setIsSyncing(true);
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error('Error al conectar con el servidor');
      const data = await res.json();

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

  return { songs, isLoading, error, isSyncing, fetchSongs, allCategories };
};

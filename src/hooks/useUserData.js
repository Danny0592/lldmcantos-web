import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { doc, getDoc, setDoc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';

export const useUserData = (user) => {
  const [favorites, setFavorites] = useState([]);
  const [history, setHistory] = useState([]);

  // Load from local storage initially
  useEffect(() => {
    const savedFavs = localStorage.getItem('lldmcantos_favs');
    const savedHist = localStorage.getItem('lldmcantos_hist');
    if (savedFavs) setFavorites(JSON.parse(savedFavs));
    if (savedHist) setHistory(JSON.parse(savedHist));
  }, []);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('lldmcantos_favs', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('lldmcantos_hist', JSON.stringify(history));
  }, [history]);

  // Firebase sync
  useEffect(() => {
    if (user) {
      const fetchUserData = async () => {
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            if (data.favorites) setFavorites(data.favorites);
            if (data.history) setHistory(data.history);
          } else {
            // Create initial doc if it doesn't exist
            await setDoc(doc(db, 'users', user.uid), {
              favorites: favorites,
              history: history
            });
          }
        } catch (err) {
          console.error("Error fetching user data:", err);
        }
      };
      fetchUserData();
    } else {
      // If logged out, load local storage backup again
      const savedFavs = localStorage.getItem('lldmcantos_favs');
      if (savedFavs) setFavorites(JSON.parse(savedFavs));
    }
  }, [user]);

  const addFavorite = async (songId) => {
    setFavorites(prev => [...prev, songId]);
    if (user) {
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          favorites: arrayUnion(songId)
        });
      } catch (err) { console.error(err); }
    }
  };

  const removeFavorite = async (songId) => {
    setFavorites(prev => prev.filter(id => id !== songId));
    if (user) {
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          favorites: arrayRemove(songId)
        });
      } catch (err) { console.error(err); }
    }
  };

  const addToHistory = async (songId) => {
    setHistory(prev => {
      const newHist = prev.filter(id => id !== songId);
      return [songId, ...newHist].slice(0, 50);
    });
    if (user) {
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          history: arrayUnion(songId)
        });
      } catch (err) { console.error(err); }
    }
  };

  const clearData = () => {
    setFavorites([]);
    setHistory([]);
  };

  return { favorites, history, addFavorite, removeFavorite, addToHistory, clearData };
};

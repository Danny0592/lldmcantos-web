import { useState, useEffect } from 'react';
import { auth } from '../firebase';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut
} from 'firebase/auth';

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [authError, setAuthError] = useState('');
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const login = async (email, password) => {
    setIsAuthLoading(true);
    setAuthError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
      return true;
    } catch (err) {
      setAuthError(err.message.replace('Firebase:', ''));
      return false;
    } finally {
      setIsAuthLoading(false);
    }
  };

  const register = async (email, password) => {
    setIsAuthLoading(true);
    setAuthError('');
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      return true;
    } catch (err) {
      setAuthError(err.message.replace('Firebase:', ''));
      return false;
    } finally {
      setIsAuthLoading(false);
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  return {
    user,
    authError,
    setAuthError,
    isAuthLoading,
    login,
    register,
    logout
  };
};

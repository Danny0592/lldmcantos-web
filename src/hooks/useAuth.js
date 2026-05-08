/**
 * Archivo: src/hooks/useAuth.js
 * Descripción: Hook que gestiona la autenticación del usuario con Firebase.
 * Exporta:
 *   - user: objeto del usuario autenticado (null si no lo está)
 *   - authError: mensaje de error de autenticación
 *   - isAuthLoading: bandera de carga durante login/registro
 *   - login(email, password): inicia sesión
 *   - register(email, password): crea cuenta nueva
 *   - logout(): cierra sesión
 */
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

  /**
 * Inicia sesión con correo y contraseña.
 * @param {string} email - Dirección de correo del usuario.
 * @param {string} password - Contraseña del usuario.
 * @returns {Promise<boolean>} true si la autenticación tuvo éxito, false en caso contrario.
 */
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

  /**
 * Registra una cuenta nueva con correo y contraseña.
 * @param {string} email - Dirección de correo del nuevo usuario.
 * @param {string} password - Contraseña del nuevo usuario.
 * @returns {Promise<boolean>} true si el registro fue exitoso, false en caso de error.
 */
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

  /**
 * Cierra la sesión del usuario actual.
 * @returns {Promise<void>} Resolución cuando la sesión se ha cerrado.
 */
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

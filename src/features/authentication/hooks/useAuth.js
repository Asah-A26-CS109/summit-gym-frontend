import { useContext } from 'react';
import { AuthContext } from '../context/authContext';

/**
 * Access authentication state and actions from AuthProvider.
 */
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider.');
  }

  return context;
}

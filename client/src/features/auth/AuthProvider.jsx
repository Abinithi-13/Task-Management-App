import { useEffect, useMemo, useState } from 'react';
import { AuthContext } from './AuthContext.js';
import * as authApi from './authApi.js';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState('');

  useEffect(() => {
    let active = true;
    authApi.getCurrentUser()
      .then(({ user: current }) => { if (active) setUser(current); })
      .catch((error) => {
        if (active && error.status !== 401) setSessionError(error.message);
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function signIn(credentials) {
    const { user: current } = await authApi.login(credentials);
    setUser(current);
    setSessionError('');
  }

  async function signUp(details) {
    const { user: current } = await authApi.register(details);
    setUser(current);
    setSessionError('');
  }

  async function signOut() {
    await authApi.logout();
    setUser(null);
  }

  const value = useMemo(() => ({
    user, loading, sessionError, signIn, signUp, signOut,
  }), [user, loading, sessionError]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

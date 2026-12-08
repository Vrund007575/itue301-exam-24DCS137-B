import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState(() => {
    try {
      const saved = localStorage.getItem('medislot_auth');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return { user: null, token: null, role: null };
  });

  const login = (userData, token) => {
    const next = {
      user: userData,
      token,
      role: userData?.role || null,
    };
    setAuthState(next);
    localStorage.setItem('medislot_auth', JSON.stringify(next));
  };

  const logout = () => {
    const empty = { user: null, token: null, role: null };
    setAuthState(empty);
    localStorage.removeItem('medislot_auth');
  };

  return (
    <AuthContext.Provider
      value={{
        user: authState.user,
        token: authState.token,
        role: authState.role,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

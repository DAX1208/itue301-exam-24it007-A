import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    const saved = localStorage.getItem('swiftparcel_auth');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return { customer: null, token: null, role: null };
      }
    }
    return { customer: null, token: null, role: null };
  });

  function login(customerData, token) {
    const next = {
      customer: customerData,
      token,
      role: customerData?.role || null,
    };
    setAuth(next);
    localStorage.setItem('swiftparcel_auth', JSON.stringify(next));
  }

  function logout() {
    setAuth({ customer: null, token: null, role: null });
    localStorage.removeItem('swiftparcel_auth');
  }

  return (
    <AuthContext.Provider value={{ ...auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

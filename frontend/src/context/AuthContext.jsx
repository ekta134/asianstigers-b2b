import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [seller, setSeller] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('at_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get('/auth/me')
      .then((res) => setSeller(res.data.seller))
      .catch(() => {
        localStorage.removeItem('at_token');
        setSeller(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('at_token', res.data.token);
    setSeller(res.data.seller);
    return res.data.seller;
  };

  const logout = () => {
    localStorage.removeItem('at_token');
    setSeller(null);
  };

  return (
    <AuthContext.Provider value={{ seller, setSeller, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

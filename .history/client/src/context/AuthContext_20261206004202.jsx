import { createContext, useContext, useState } from 'react';
import axiosClient from '../api/axiosClient';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('userInfo');
    return saved ? JSON.parse(saved) : null;
  });

  const login = async (email, password) => {
    const { data } = await axiosClient.post('/auth/login', { email, password });
    localStorage.setItem('userInfo', JSON.stringify(data.data));
    sessionStorage.setItem('showLoginNotices', '1'); // báo cho pop-up thông báo hiện ra
    setUser(data.data);
    return data.data;
  };

  const register = async (formData) => {
    const { data } = await axiosClient.post('/auth/register', formData);
    localStorage.setItem('userInfo', JSON.stringify(data.data));
    sessionStorage.setItem('showLoginNotices', '1'); // báo cho pop-up thông báo hiện ra
    setUser(data.data);
    return data.data;
  };

  const updateUserLocal = (updatedFields) => {
    const updated = { ...user, ...updatedFields };
    setUser(updated);
    localStorage.setItem('userInfo', JSON.stringify(updated));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('userInfo');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateUserLocal }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
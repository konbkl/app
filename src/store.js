import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from './api';
import FALLBACK_SERVICES from './services.fallback.json';
import { setLanguage } from './i18n';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [services, setServices] = useState(FALLBACK_SERVICES);
  const [settings, setSettings] = useState({});
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [lang, setLang] = useState('en');

  // Load saved session + cart, then fetch the live catalog from the website backend
  useEffect(() => {
    (async () => {
      try {
        const [u, c, l] = await Promise.all([AsyncStorage.getItem('user'), AsyncStorage.getItem('cart'), AsyncStorage.getItem('lang')]);
        if (l) { setLanguage(l); setLang(l); }
        if (u) setUser(JSON.parse(u));
        if (c) setCart(JSON.parse(c));
      } catch (e) {}
      setLoaded(true);
      try {
        const data = await api.catalog();
        const list = data && data.catalog && data.catalog.services;
        if (Array.isArray(list) && list.length) setServices(list);
        if (data && data.catalog && data.catalog.settings) setSettings(data.catalog.settings);
      } catch (e) {
        // offline: keep bundled services
      }
    })();
  }, []);

  useEffect(() => { if (loaded) AsyncStorage.setItem('cart', JSON.stringify(cart)).catch(() => {}); }, [cart, loaded]);
  useEffect(() => {
    if (!loaded) return;
    if (user) AsyncStorage.setItem('user', JSON.stringify(user)).catch(() => {});
    else AsyncStorage.removeItem('user').catch(() => {});
  }, [user, loaded]);

  const changeLang = useCallback((code) => { setLanguage(code); setLang(code); AsyncStorage.setItem('lang', code).catch(() => {}); }, []);
  const login = useCallback((u) => setUser(u), []);
  const logout = useCallback(() => setUser(null), []);

  const refreshUser = useCallback(async () => {
    if (!user || !user.email) return;
    try {
      const res = await api.getUser(user.email);
      if (res && res.user) setUser((prev) => ({ ...(prev || {}), ...res.user }));
    } catch (e) {}
  }, [user]);

  const addToCart = useCallback((service) => {
    setCart((prev) => (prev.some((i) => i.service.id === service.id) ? prev : [...prev, { service, quantity: 1 }]));
  }, []);
  const removeFromCart = useCallback((id) => setCart((prev) => prev.filter((i) => i.service.id !== id)), []);
  const clearCart = useCallback(() => setCart([]), []);

  const cartTotal = useMemo(() => cart.reduce((s, i) => s + Number(i.service.dealPrice || 0) * (i.quantity || 1), 0), [cart]);

  const value = { services, settings, user, login, logout, refreshUser, cart, addToCart, removeFromCart, clearCart, cartTotal, loaded, lang, changeLang };
  return React.createElement(AppContext.Provider, { value }, children);
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

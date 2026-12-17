import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api, getStoredToken, setStoredToken } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getStoredToken()));
  const [authConfig, setAuthConfig] = useState({
    googleOAuthConfigured: false,
    googleClientId: '',
  });
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('login');
  const [modalReason, setModalReason] = useState('');
  const [phonePromptOpen, setPhonePromptOpen] = useState(false);
  const [suggestedPhone, setSuggestedPhone] = useState('');
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const pendingActionRef = useRef(null);

  useEffect(() => {
    api
      .getAuthConfig()
      .then((cfg) => setAuthConfig(cfg))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .me()
      .then((res) => {
        setUser(res.user);
        if (res.user && !res.user.phone) {
          setPhonePromptOpen(true);
        }
      })
      .catch(() => {
        setStoredToken('');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const openAuthModal = (mode = 'login', reason = '', onAfterAuth = null) => {
    setModalMode(mode === 'forgot' ? 'forgot' : 'login');
    setModalReason(reason);
    pendingActionRef.current = typeof onAfterAuth === 'function' ? onAfterAuth : null;
    setModalOpen(true);
  };

  const closeAuthModal = () => {
    setModalOpen(false);
    setModalMode('login');
    setModalReason('');
    pendingActionRef.current = null;
  };

  const runPendingAction = async (authenticatedUser) => {
    const fn = pendingActionRef.current;
    pendingActionRef.current = null;
    if (fn) {
      await fn(authenticatedUser);
    }
  };

  const completeAuthSession = async (res, fallbackDigits = '') => {
    setStoredToken(res.token);
    setUser(res.user);
    setModalOpen(false);
    setModalMode('login');
    setModalReason('');

    const needsPhone = Boolean(res.needsPhoneCollection || !res.user?.phone);
    if (needsPhone) {
      setSuggestedPhone(fallbackDigits || '');
      setPhonePromptOpen(true);
      return { user: res.user, needsPhoneCollection: true };
    }

    setSuggestedPhone('');
    setPhonePromptOpen(false);
    await runPendingAction(res.user);
    return { user: res.user, needsPhoneCollection: false };
  };

  const login = async ({ email, phone, password }, fallbackDigits = '') => {
    const res = await api.login({ email, phone, password });
    return completeAuthSession(res, fallbackDigits);
  };

  const googleLogin = async (credential) => {
    const res = await api.googleLogin(credential);
    return completeAuthSession(res, '');
  };

  const saveLoginPhone = async (normalizedPhone) => {
    const res = await api.savePhone(normalizedPhone);
    setUser(res.user);
    setPhonePromptOpen(false);
    setSuggestedPhone('');
    await runPendingAction(res.user);
    return res.user;
  };

  const cancelPhoneCollection = () => {
    setStoredToken('');
    setUser(null);
    setPhonePromptOpen(false);
    setSuggestedPhone('');
    pendingActionRef.current = null;
  };

  const forgotPassword = async (email) => api.forgotPassword(email);

  const resetPassword = async (payload) => api.resetPassword(payload);

  const updateProfile = async (payload) => {
    const res = await api.updateProfile(payload);
    setUser(res.user);
    return res;
  };

  const uploadProfilePhoto = async (file) => {
    const res = await api.uploadProfilePhoto(file);
    setUser(res.user);
    return res;
  };

  const removeProfilePhoto = async () => {
    const res = await api.removeProfilePhoto();
    setUser(res.user);
    return res;
  };

  const changePassword = async (payload) => api.changePassword(payload);

  const logout = () => {
    setStoredToken('');
    setUser(null);
    setPhonePromptOpen(false);
    setSuggestedPhone('');
    pendingActionRef.current = null;
  };

  const requestLogout = () => {
    setLogoutConfirmOpen(true);
  };

  const cancelLogout = () => {
    setLogoutConfirmOpen(false);
  };

  const confirmLogout = () => {
    logout();
    setLogoutConfirmOpen(false);
    const protectedPaths = ['/account', '/orders', '/admin', '/checkout', '/track'];
    if (protectedPaths.some((p) => location.pathname.startsWith(p))) {
      navigate('/', { replace: true });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authConfig,
        modalOpen,
        modalMode,
        modalReason,
        phonePromptOpen,
        suggestedPhone,
        setModalMode,
        openAuthModal,
        closeAuthModal,
        login,
        googleLogin,
        saveLoginPhone,
        cancelPhoneCollection,
        forgotPassword,
        resetPassword,
        updateProfile,
        uploadProfilePhoto,
        removeProfilePhoto,
        changePassword,
        logout,
        logoutConfirmOpen,
        requestLogout,
        cancelLogout,
        confirmLogout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

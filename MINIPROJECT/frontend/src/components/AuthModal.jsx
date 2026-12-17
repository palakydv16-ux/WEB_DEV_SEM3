import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { AuthSplitPanel } from './AuthSplitPanel.jsx';

export function AuthModal() {
  const { modalOpen, modalMode, modalReason, setModalMode, closeAuthModal } = useAuth();

  useEffect(() => {
    if (!modalOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeAuthModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen, closeAuthModal]);

  if (!modalOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="SÉVÉN Account Sign In"
      onClick={closeAuthModal}
    >
      <div className="auth-modal-shell" onClick={(e) => e.stopPropagation()}>
        <AuthSplitPanel
          mode={modalMode}
          setMode={setModalMode}
          reason={modalReason}
          onClose={closeAuthModal}
          showGuestOption
        />
      </div>
    </div>,
    document.body
  );
}

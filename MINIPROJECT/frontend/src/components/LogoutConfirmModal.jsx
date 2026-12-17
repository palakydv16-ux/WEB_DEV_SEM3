import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { LogOut, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export function LogoutConfirmModal() {
  const { logoutConfirmOpen, cancelLogout, confirmLogout } = useAuth();
  const cancelBtnRef = useRef(null);

  useEffect(() => {
    if (!logoutConfirmOpen) return undefined;

    cancelBtnRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        cancelLogout();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [logoutConfirmOpen, cancelLogout]);

  if (!logoutConfirmOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-dialog-title"
      aria-describedby="logout-dialog-desc"
      onClick={cancelLogout}
    >
      <div className="modal-card logout-confirm-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="icon-btn logout-confirm-close"
          aria-label="Close logout confirmation"
          onClick={cancelLogout}
        >
          <X size={19} strokeWidth={1.6} />
        </button>

        <div className="logout-confirm-icon" aria-hidden="true">
          <LogOut size={20} strokeWidth={1.6} />
        </div>

        <span className="eyebrow">Maison SÉVÉN</span>
        <h2 id="logout-dialog-title" className="logout-confirm-title">
          Are you sure you want to log out?
        </h2>
        <p id="logout-dialog-desc" className="logout-confirm-copy">
          You&apos;ll need to sign in again to access your account.
        </p>

        <div className="logout-confirm-actions">
          <button
            ref={cancelBtnRef}
            type="button"
            className="btn btn--secondary"
            onClick={cancelLogout}
          >
            Cancel
          </button>
          <button type="button" className="btn btn--primary" onClick={confirmLogout}>
            Yes, Log Out
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

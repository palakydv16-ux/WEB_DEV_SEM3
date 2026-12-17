import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { AuthSplitPanel } from '../components/AuthSplitPanel.jsx';

export function LoginPage() {
  const { user, phonePromptOpen } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');

  if (user && !phonePromptOpen) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/account'} replace />;
  }

  return (
    <main className="section section--cream">
      <div className="container" style={{ maxWidth: '920px' }}>
        <AuthSplitPanel
          mode={mode}
          setMode={setMode}
          onAuthenticated={(u) => navigate(u?.role === 'admin' ? '/admin' : '/account')}
        />
      </div>
    </main>
  );
}

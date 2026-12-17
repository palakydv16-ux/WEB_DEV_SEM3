import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import { LogoIntro } from './components/LogoIntro.jsx';
import { Navbar } from './components/Navbar.jsx';
import { Footer } from './components/Footer.jsx';
import { CartDrawer } from './components/CartDrawer.jsx';
import { SearchModal } from './components/SearchModal.jsx';
import { AuthModal } from './components/AuthModal.jsx';
import { PhoneCollectionModal } from './components/PhoneCollectionModal.jsx';
import { LogoutConfirmModal } from './components/LogoutConfirmModal.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { ShopPage } from './pages/ShopPage.jsx';
import { CollectionsPage } from './pages/CollectionsPage.jsx';
import { ProductDetailPage } from './pages/ProductDetailPage.jsx';
import { StoryPage } from './pages/StoryPage.jsx';
import { ContactPage } from './pages/ContactPage.jsx';
import { AccountPage } from './pages/AccountPage.jsx';
import { CheckoutPage } from './pages/CheckoutPage.jsx';
import { TrackOrderPage } from './pages/TrackOrderPage.jsx';
import { AdminPage } from './pages/AdminPage.jsx';
import { UnsubscribePage } from './pages/UnsubscribePage.jsx';
import { VerifyNewsletterPage } from './pages/VerifyNewsletterPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { ResetPasswordPage } from './pages/ResetPasswordPage.jsx';

const INTRO_SEEN_KEY = 'seven_intro_seen_v1';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function AppShell() {
  const [showIntro, setShowIntro] = useState(() => !sessionStorage.getItem(INTRO_SEEN_KEY));
  const [searchOpen, setSearchOpen] = useState(false);

  const handleFinishIntro = () => {
    sessionStorage.setItem(INTRO_SEEN_KEY, '1');
    setShowIntro(false);
  };

  const handleReplayIntro = () => {
    sessionStorage.removeItem(INTRO_SEEN_KEY);
    setShowIntro(true);
  };

  return (
    <>
      <ScrollToTop />
      {showIntro && <LogoIntro onFinish={handleFinishIntro} />}
      <div className="announcement-bar">
        New Collection · Twelve Daily Essentials in Frosted Ivory &amp; Champagne Gold
      </div>
      <Navbar onOpenSearch={() => setSearchOpen(true)} />
      <Routes>
        <Route path="/" element={<HomePage introComplete={!showIntro} />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/collections" element={<CollectionsPage />} />
        <Route path="/product/:slug" element={<ProductDetailPage />} />
        <Route path="/story" element={<StoryPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/orders" element={<AccountPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/track" element={<TrackOrderPage />} />
        <Route path="/track/:orderId" element={<TrackOrderPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/unsubscribe" element={<UnsubscribePage />} />
        <Route path="/newsletter/verify" element={<VerifyNewsletterPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
      <Footer onReplayIntro={handleReplayIntro} />
      <CartDrawer />
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <AuthModal />
      <PhoneCollectionModal />
      <LogoutConfirmModal />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <AppShell />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

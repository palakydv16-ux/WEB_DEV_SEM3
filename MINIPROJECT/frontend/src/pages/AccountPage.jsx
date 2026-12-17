import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  MailCheck,
  Package,
  Pencil,
  ShieldCheck,
  Trash2,
  Upload,
  User as UserIcon,
  X,
} from 'lucide-react';
import { api, resolveAssetUrl } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { formatIndianMobile, normalizeIndianMobile } from '../utils/phone.js';

const ALLOWED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

export function AccountPage() {
  const {
    user,
    loading,
    openAuthModal,
    updateProfile,
    uploadProfilePhoto,
    removeProfilePhoto,
    changePassword,
    requestLogout,
  } = useAuth();
  const { itemCount, subtotal, setDrawerOpen } = useCart();

  const photoInputRef = useRef(null);
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const [newsletter, setNewsletter] = useState({
    status: 'Not Subscribed',
    busy: false,
    feedback: '',
    feedbackType: '',
  });

  const [profileForm, setProfileForm] = useState({
    name: '',
    phone: '',
    street: '',
    area: '',
    city: '',
    state: '',
    pinCode: '',
  });
  const [profileStatus, setProfileStatus] = useState({ type: '', text: '' });
  const [profileBusy, setProfileBusy] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);

  // Profile Photo Upload State
  const [pendingPhotoFile, setPendingPhotoFile] = useState(null);
  const [pendingPhotoPreview, setPendingPhotoPreview] = useState('');
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoStatus, setPhotoStatus] = useState({ type: '', text: '' });

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [pwStatus, setPwStatus] = useState({ type: '', text: '' });
  const [pwBusy, setPwBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    const addr = user.defaultAddress || {};
    setProfileForm({
      name: user.name || '',
      phone: user.phone || addr.phone || '',
      street: addr.street || '',
      area: addr.area || '',
      city: addr.city || '',
      state: addr.state || '',
      pinCode: addr.pinCode || '',
    });

    setOrdersLoading(true);
    api
      .getMyOrders()
      .then((res) => setOrders(res.orders || []))
      .catch(() => setOrders([]))
      .finally(() => setOrdersLoading(false));

    api
      .getNewsletterStatus()
      .then((res) =>
        setNewsletter((prev) => ({ ...prev, status: res.status || 'Not Subscribed' }))
      )
      .catch(() => {});
  }, [user]);

  useEffect(() => {
    return () => {
      if (pendingPhotoPreview) {
        URL.revokeObjectURL(pendingPhotoPreview);
      }
    };
  }, [pendingPhotoPreview]);

  const handlePhotoFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoStatus({ type: '', text: '' });

    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      setPhotoStatus({
        type: 'err',
        text: 'Please choose a JPG, JPEG, PNG, or WebP image file.',
      });
      e.target.value = '';
      return;
    }

    if (file.size > MAX_PHOTO_BYTES) {
      setPhotoStatus({
        type: 'err',
        text: 'Image file size must be 2 MB or smaller.',
      });
      e.target.value = '';
      return;
    }

    if (pendingPhotoPreview) {
      URL.revokeObjectURL(pendingPhotoPreview);
    }
    setPendingPhotoFile(file);
    setPendingPhotoPreview(URL.createObjectURL(file));
  };

  const handleSavePhoto = async () => {
    if (!pendingPhotoFile) return;
    setPhotoBusy(true);
    setPhotoStatus({ type: '', text: '' });
    try {
      const res = await uploadProfilePhoto(pendingPhotoFile);
      if (pendingPhotoPreview) URL.revokeObjectURL(pendingPhotoPreview);
      setPendingPhotoFile(null);
      setPendingPhotoPreview('');
      if (photoInputRef.current) photoInputRef.current.value = '';
      setPhotoStatus({ type: 'ok', text: res.message || 'Profile photo saved.' });
    } catch (err) {
      setPhotoStatus({ type: 'err', text: err.message || 'Unable to upload profile photo.' });
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleCancelPhotoPreview = () => {
    if (pendingPhotoPreview) URL.revokeObjectURL(pendingPhotoPreview);
    setPendingPhotoFile(null);
    setPendingPhotoPreview('');
    if (photoInputRef.current) photoInputRef.current.value = '';
  };

  const handleRemovePhoto = async () => {
    setPhotoBusy(true);
    setPhotoStatus({ type: '', text: '' });
    try {
      const res = await removeProfilePhoto();
      handleCancelPhotoPreview();
      setPhotoStatus({ type: 'ok', text: res.message || 'Profile photo removed.' });
    } catch (err) {
      setPhotoStatus({ type: 'err', text: err.message || 'Unable to remove profile photo.' });
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleCancelProfileEdit = () => {
    if (user) {
      const addr = user.defaultAddress || {};
      setProfileForm({
        name: user.name || '',
        phone: user.phone || addr.phone || '',
        street: addr.street || '',
        area: addr.area || '',
        city: addr.city || '',
        state: addr.state || '',
        pinCode: addr.pinCode || '',
      });
    }
    setProfileStatus({ type: '', text: '' });
    setEditingProfile(false);
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (profileForm.name.trim().length < 2) {
      setProfileStatus({ type: 'err', text: 'Name must be at least 2 characters.' });
      return;
    }

    const rawPhone = String(profileForm.phone || '').trim();
    let normalizedPhone = '';
    if (rawPhone) {
      normalizedPhone = normalizeIndianMobile(rawPhone);
      if (!normalizedPhone) {
        setProfileStatus({
          type: 'err',
          text: 'Please enter a valid 10-digit Indian mobile number (with or without +91).',
        });
        return;
      }
    }

    setProfileBusy(true);
    setProfileStatus({ type: '', text: '' });
    try {
      const res = await updateProfile({
        name: profileForm.name,
        phone: normalizedPhone,
        defaultAddress: {
          fullName: profileForm.name,
          phone: normalizedPhone,
          email: user.email,
          street: profileForm.street,
          area: profileForm.area,
          city: profileForm.city,
          state: profileForm.state,
          pinCode: profileForm.pinCode,
        },
      });
      setProfileStatus({ type: 'ok', text: res.message || 'Profile saved.' });
      setEditingProfile(false);
    } catch (err) {
      setProfileStatus({ type: 'err', text: err.message || 'Unable to update profile.' });
    } finally {
      setProfileBusy(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (user.hasPassword && !pwForm.currentPassword) {
      setPwStatus({ type: 'err', text: 'Please enter your current password.' });
      return;
    }
    if (pwForm.newPassword.length < 8) {
      setPwStatus({ type: 'err', text: 'New password must be at least 8 characters.' });
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwStatus({ type: 'err', text: 'New passwords do not match.' });
      return;
    }

    setPwBusy(true);
    setPwStatus({ type: '', text: '' });
    try {
      const res = await changePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwStatus({ type: 'ok', text: res.message || 'Password updated.' });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPwStatus({ type: 'err', text: err.message || 'Unable to update password.' });
    } finally {
      setPwBusy(false);
    }
  };

  const handleNewsletterSubscribe = async () => {
    setNewsletter((prev) => ({ ...prev, busy: true, feedback: '', feedbackType: '' }));
    try {
      const res = await api.subscribeNewsletter();
      setNewsletter({
        status: res.status || 'Pending',
        busy: false,
        feedback: res.message,
        feedbackType: 'ok',
      });
    } catch (err) {
      setNewsletter((prev) => ({
        ...prev,
        busy: false,
        feedback: err.message || 'Unable to update subscription.',
        feedbackType: 'err',
      }));
    }
  };

  const handleNewsletterUnsubscribe = async () => {
    setNewsletter((prev) => ({ ...prev, busy: true, feedback: '', feedbackType: '' }));
    try {
      const res = await api.accountUnsubscribeNewsletter();
      setNewsletter({
        status: res.status || 'Unsubscribed',
        busy: false,
        feedback: res.message,
        feedbackType: 'ok',
      });
    } catch (err) {
      setNewsletter((prev) => ({
        ...prev,
        busy: false,
        feedback: err.message || 'Unable to unsubscribe.',
        feedbackType: 'err',
      }));
    }
  };

  if (loading) {
    return (
      <main className="section section--cream">
        <div className="container">
          <div className="empty-state">Checking your SÉVÉN session...</div>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="section section--cream">
        <div className="container" style={{ maxWidth: '680px' }}>
          <span className="eyebrow">SÉVÉN Circle</span>
          <h1 className="display-title" style={{ fontSize: 'clamp(2.1rem, 3.8vw, 3.2rem)' }}>
            Your Account &amp; Orders
          </h1>
          <div className="panel-card" style={{ marginTop: '1.75rem' }}>
            <p className="lead-copy" style={{ marginTop: 0 }}>
              Sign in to your SÉVÉN account to save your shopping bag, place orders, view order
              history, manage newsletter preferences, and track deliveries.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', marginTop: '1.5rem' }}>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => openAuthModal('login')}
              >
                Sign In
              </button>
              <Link to="/shop" className="btn btn--ghost">
                Continue Exploring
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="section section--cream">
      <div className="container" style={{ maxWidth: '1040px' }}>
        <div className="section-header-row" style={{ marginBottom: '1.75rem' }}>
          <div className="account-hero-identity">
            <div className="account-avatar-mini" aria-hidden="true">
              {user.profilePhoto ? (
                <img src={resolveAssetUrl(user.profilePhoto)} alt={user.name} />
              ) : (
                <span>{(user.name || 'S').slice(0, 1).toUpperCase()}</span>
              )}
            </div>
            <div>
              <span className="eyebrow">
                {user.role === 'admin' ? 'Administrator Account' : 'Customer Dashboard'}
              </span>
              <h1 className="display-title" style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)' }}>
                Welcome, {user.name}
              </h1>
              <p style={{ margin: '0.3rem 0 0', color: 'var(--color-ink-muted)' }}>
                {user.email}
                {user.phone ? ` · ${formatIndianMobile(user.phone)}` : ''}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
            {user.role === 'admin' && (
              <Link to="/admin" className="btn btn--primary btn--sm">
                Admin Dashboard
              </Link>
            )}
            <Link to="/track" className="btn btn--secondary btn--sm">
              Track My Order
            </Link>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => setDrawerOpen(true)}
            >
              Bag ({itemCount} · ${subtotal})
            </button>
            <button type="button" className="btn btn--ghost" onClick={requestLogout}>
              Logout
            </button>
          </div>
        </div>

        {/* Three Polished Account Boxes */}
        <div className="account-boxes-grid" role="tablist" aria-label="Account sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'orders'}
            className={`account-box ${activeTab === 'orders' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            <div className="account-box-icon">
              <Package size={20} strokeWidth={1.6} />
            </div>
            <div className="account-box-content">
              <span className="account-box-eyebrow">Order History</span>
              <h2 className="account-box-title">My Orders</h2>
              <p className="account-box-meta">
                {orders.length} {orders.length === 1 ? 'order placed' : 'orders placed'} · View &amp; track
              </p>
            </div>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'profile'}
            className={`account-box ${activeTab === 'profile' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <div className="account-box-icon">
              <UserIcon size={20} strokeWidth={1.6} />
            </div>
            <div className="account-box-content">
              <span className="account-box-eyebrow">Personal Details</span>
              <h2 className="account-box-title">My Profile</h2>
              <p className="account-box-meta">
                {user.phone
                  ? formatIndianMobile(user.phone)
                  : profileForm.city
                  ? `${profileForm.city}${profileForm.state ? `, ${profileForm.state}` : ''}`
                  : 'Photo, mobile & address'}
              </p>
            </div>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'security'}
            className={`account-box ${activeTab === 'security' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('security')}
          >
            <div className="account-box-icon">
              <ShieldCheck size={20} strokeWidth={1.6} />
            </div>
            <div className="account-box-content">
              <span className="account-box-eyebrow">Account Security</span>
              <h2 className="account-box-title">Password &amp; Access</h2>
              <p className="account-box-meta">
                Newsletter: {newsletter.status}
              </p>
            </div>
          </button>
        </div>

        {/* Newsletter Status Strip */}
        <div
          className="panel-card"
          style={{
            marginBottom: '1.75rem',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
            <div className="account-box-icon">
              <MailCheck size={19} strokeWidth={1.6} />
            </div>
            <div>
              <span className="account-box-eyebrow">Newsletter Subscription ({user.email})</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginTop: '0.2rem' }}>
                <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem' }}>
                  Editorial Dispatches
                </strong>
                <span
                  className={`status-pill ${
                    newsletter.status === 'Subscribed' ? 'status-pill--accent' : ''
                  }`}
                >
                  {newsletter.status}
                </span>
              </div>
              {newsletter.feedback && (
                <p
                  className={`form-feedback ${
                    newsletter.feedbackType === 'ok' ? 'form-feedback--ok' : 'form-feedback--err'
                  }`}
                  style={{ margin: '0.35rem 0 0' }}
                >
                  {newsletter.feedback}
                </p>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            {newsletter.status === 'Subscribed' ? (
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                disabled={newsletter.busy}
                onClick={handleNewsletterUnsubscribe}
              >
                {newsletter.busy ? 'Updating...' : 'Unsubscribe'}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn--primary btn--sm"
                disabled={newsletter.busy}
                onClick={handleNewsletterSubscribe}
              >
                {newsletter.busy
                  ? 'Sending...'
                  : newsletter.status === 'Pending'
                  ? 'Resend Confirmation Email'
                  : 'Subscribe'}
              </button>
            )}
          </div>
        </div>

        {activeTab === 'orders' && (
          <section aria-label="My Orders">
            {ordersLoading ? (
              <div className="empty-state">Loading your orders...</div>
            ) : orders.length === 0 ? (
              <div className="empty-state">
                <p style={{ margin: '0 0 1.25rem', color: 'var(--color-ink-muted)' }}>
                  You have not placed any orders yet.
                </p>
                <Link to="/shop" className="btn btn--primary btn--sm">
                  Shop Collection
                </Link>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '1.15rem' }}>
                {orders.map((order) => (
                  <article key={order.orderId} className="panel-card">
                    <div className="order-card-header">
                      <div>
                        <span className="field-label">Order ID</span>
                        <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem' }}>
                          {order.orderId}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--color-taupe)' }}>
                          {new Date(order.createdAt).toLocaleString()}
                        </div>
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                        <span className="status-pill status-pill--accent">{order.orderStatus}</span>
                        <span className="status-pill">Payment: {order.paymentStatus}</span>
                        <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', color: 'var(--color-burgundy)', marginLeft: '0.5rem' }}>
                          ${order.totalAmount}
                        </strong>
                      </div>
                    </div>

                    <div className="order-items-mini">
                      {order.items.map((item) => (
                        <div key={item.productId} className="order-item-row">
                          <img src={item.image} alt={item.name} />
                          <div>
                            <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.08rem' }}>
                              {item.name}
                            </div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--color-ink-muted)' }}>
                              Qty {item.quantity} · ${item.lineTotal}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1rem' }}>
                      <button
                        type="button"
                        className="btn btn--secondary btn--sm"
                        onClick={() => setSelectedOrder(order)}
                      >
                        View Details
                      </button>
                      <Link to={`/track/${order.orderId}`} className="btn btn--primary btn--sm">
                        Track Order
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'profile' && (
          <div className="profile-layout-stack">
            {/* Optional Profile Photo Upload & Identity Summary Card */}
            <section className="panel-card profile-photo-card" aria-label="Profile Photo">
              <div className="profile-avatar-stage">
                <div className="profile-avatar-circle">
                  {pendingPhotoPreview || user.profilePhoto ? (
                    <img
                      src={pendingPhotoPreview || resolveAssetUrl(user.profilePhoto)}
                      alt={`${user.name} profile`}
                    />
                  ) : (
                    <div className="profile-avatar-fallback" aria-label="Default profile avatar">
                      <UserIcon size={36} strokeWidth={1.35} />
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className="profile-avatar-cam-btn"
                  aria-label={user.profilePhoto ? 'Change profile photo' : 'Upload profile photo'}
                  disabled={photoBusy}
                  onClick={() => photoInputRef.current?.click()}
                >
                  <Camera size={16} strokeWidth={1.7} />
                </button>

                <input
                  ref={photoInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={handlePhotoFileChange}
                />
              </div>

              <div className="profile-photo-details">
                <div className="profile-identity-top">
                  <div>
                    <span className="account-box-eyebrow">
                      {user.role === 'admin' ? 'Administrator Portrait' : 'SÉVÉN Member Portrait'}
                    </span>
                    <h2 className="profile-identity-name">{user.name}</h2>
                    <p className="profile-identity-meta">
                      {user.email}
                      {user.phone ? ` · ${formatIndianMobile(user.phone)}` : ''}
                    </p>
                  </div>
                  <span className="status-pill">
                    {user.role === 'admin' ? 'Administrator' : 'Member'}
                  </span>
                </div>

                <p className="profile-photo-hint">
                  Optional portrait in JPG, JPEG, PNG, or WebP (max 2 MB). Preview before saving.
                </p>

                <div className="profile-photo-actions">
                  {pendingPhotoPreview ? (
                    <>
                      <button
                        type="button"
                        className="btn btn--primary btn--sm"
                        disabled={photoBusy}
                        onClick={handleSavePhoto}
                      >
                        <Upload size={14} /> {photoBusy ? 'Saving...' : 'Save Photo'}
                      </button>
                      <button
                        type="button"
                        className="btn btn--secondary btn--sm"
                        disabled={photoBusy}
                        onClick={handleCancelPhotoPreview}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="btn btn--secondary btn--sm"
                        disabled={photoBusy}
                        onClick={() => photoInputRef.current?.click()}
                      >
                        <Camera size={14} /> {user.profilePhoto ? 'Change Photo' : 'Upload Photo'}
                      </button>
                      {user.profilePhoto && (
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          disabled={photoBusy}
                          onClick={handleRemovePhoto}
                        >
                          <Trash2 size={14} /> Remove Photo
                        </button>
                      )}
                    </>
                  )}
                </div>

                {photoStatus.text && (
                  <p
                    className={`form-feedback ${
                      photoStatus.type === 'ok' ? 'form-feedback--ok' : 'form-feedback--err'
                    }`}
                    style={{ margin: '0.75rem 0 0' }}
                  >
                    {photoStatus.text}
                  </p>
                )}
              </div>
            </section>

            {/* Personal Details & Default Delivery Address Section */}
            <section className="panel-card profile-details-card" aria-label="Personal Details and Delivery Address">
              <div className="profile-section-head">
                <div>
                  <span className="account-box-eyebrow">Account Details</span>
                  <h2 className="profile-section-title">
                    Personal Details &amp; Default Delivery Address
                  </h2>
                </div>
                {!editingProfile ? (
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => {
                      setProfileStatus({ type: '', text: '' });
                      setEditingProfile(true);
                    }}
                  >
                    <Pencil size={14} /> Edit Profile
                  </button>
                ) : (
                  <span className="status-pill status-pill--accent">Editing</span>
                )}
              </div>

              {profileStatus.text && !editingProfile && (
                <p
                  className={`form-feedback ${
                    profileStatus.type === 'ok' ? 'form-feedback--ok' : 'form-feedback--err'
                  }`}
                  style={{ margin: '0 0 1.25rem' }}
                >
                  {profileStatus.text}
                </p>
              )}

              {!editingProfile ? (
                <div className="profile-summary-groups">
                  <div className="profile-summary-block">
                    <h3 className="profile-subhead">Personal Information</h3>
                    <div className="profile-read-grid">
                      <div className="profile-read-item">
                        <span className="profile-read-label">Full Name</span>
                        <span className="profile-read-value">{user.name || '—'}</span>
                      </div>
                      <div className="profile-read-item">
                        <span className="profile-read-label">Email Address</span>
                        <span className="profile-read-value">{user.email}</span>
                      </div>
                      <div className="profile-read-item">
                        <span className="profile-read-label">Mobile Number</span>
                        <span className={`profile-read-value ${!user.phone ? 'is-muted' : ''}`}>
                          {user.phone ? formatIndianMobile(user.phone) : 'Not added yet'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="profile-summary-block">
                    <h3 className="profile-subhead">Default Delivery Address</h3>
                    <div className="profile-read-grid">
                      <div className="profile-read-item profile-read-item--wide">
                        <span className="profile-read-label">House / Building &amp; Street</span>
                        <span className={`profile-read-value ${!profileForm.street ? 'is-muted' : ''}`}>
                          {profileForm.street || 'Not added yet'}
                        </span>
                      </div>
                      <div className="profile-read-item">
                        <span className="profile-read-label">Area / Locality</span>
                        <span className={`profile-read-value ${!profileForm.area ? 'is-muted' : ''}`}>
                          {profileForm.area || 'Not added yet'}
                        </span>
                      </div>
                      <div className="profile-read-item">
                        <span className="profile-read-label">City</span>
                        <span className={`profile-read-value ${!profileForm.city ? 'is-muted' : ''}`}>
                          {profileForm.city || 'Not added yet'}
                        </span>
                      </div>
                      <div className="profile-read-item">
                        <span className="profile-read-label">State</span>
                        <span className={`profile-read-value ${!profileForm.state ? 'is-muted' : ''}`}>
                          {profileForm.state || 'Not added yet'}
                        </span>
                      </div>
                      <div className="profile-read-item">
                        <span className="profile-read-label">PIN Code</span>
                        <span className={`profile-read-value ${!profileForm.pinCode ? 'is-muted' : ''}`}>
                          {profileForm.pinCode || 'Not added yet'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleProfileSave} className="profile-edit-form" noValidate>
                  <div className="profile-form-group-block">
                    <h3 className="profile-subhead">Personal Information</h3>
                    <div className="form-grid-2">
                      <div className="field-group">
                        <label className="field-label" htmlFor="prof-name">
                          Full Name
                        </label>
                        <input
                          id="prof-name"
                          type="text"
                          className="input-field input-field--rect"
                          value={profileForm.name}
                          onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                          required
                        />
                      </div>

                      <div className="field-group">
                        <label className="field-label" htmlFor="prof-email">
                          Email Address (Read-only)
                        </label>
                        <input
                          id="prof-email"
                          type="email"
                          className="input-field input-field--rect profile-input-readonly"
                          value={user.email}
                          readOnly
                          disabled
                        />
                      </div>
                    </div>

                    <div className="field-group" style={{ maxWidth: '360px' }}>
                      <label className="field-label" htmlFor="prof-phone">
                        Mobile Number (+91 India)
                      </label>
                      <input
                        id="prof-phone"
                        type="tel"
                        inputMode="numeric"
                        className="input-field input-field--rect"
                        placeholder="+91 98765 43210"
                        value={profileForm.phone}
                        onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="profile-form-group-block">
                    <h3 className="profile-subhead">Default Delivery Address</h3>
                    <div className="field-group">
                      <label className="field-label" htmlFor="prof-street">
                        House / Building &amp; Street
                      </label>
                      <input
                        id="prof-street"
                        type="text"
                        className="input-field input-field--rect"
                        placeholder="Apartment, house number, and street"
                        value={profileForm.street}
                        onChange={(e) => setProfileForm({ ...profileForm, street: e.target.value })}
                      />
                    </div>

                    <div className="form-grid-2">
                      <div className="field-group">
                        <label className="field-label" htmlFor="prof-area">
                          Area / Locality
                        </label>
                        <input
                          id="prof-area"
                          type="text"
                          className="input-field input-field--rect"
                          value={profileForm.area}
                          onChange={(e) => setProfileForm({ ...profileForm, area: e.target.value })}
                        />
                      </div>
                      <div className="field-group">
                        <label className="field-label" htmlFor="prof-city">
                          City
                        </label>
                        <input
                          id="prof-city"
                          type="text"
                          className="input-field input-field--rect"
                          value={profileForm.city}
                          onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="form-grid-2">
                      <div className="field-group">
                        <label className="field-label" htmlFor="prof-state">
                          State
                        </label>
                        <input
                          id="prof-state"
                          type="text"
                          className="input-field input-field--rect"
                          value={profileForm.state}
                          onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
                        />
                      </div>
                      <div className="field-group">
                        <label className="field-label" htmlFor="prof-pin">
                          PIN Code
                        </label>
                        <input
                          id="prof-pin"
                          type="text"
                          className="input-field input-field--rect"
                          value={profileForm.pinCode}
                          onChange={(e) =>
                            setProfileForm({ ...profileForm, pinCode: e.target.value })
                          }
                        />
                      </div>
                    </div>
                  </div>

                  {profileStatus.text && (
                    <p
                      className={`form-feedback ${
                        profileStatus.type === 'ok' ? 'form-feedback--ok' : 'form-feedback--err'
                      }`}
                      style={{ marginBottom: '1rem' }}
                    >
                      {profileStatus.text}
                    </p>
                  )}

                  <div className="profile-form-actions">
                    <button type="submit" className="btn btn--primary" disabled={profileBusy}>
                      {profileBusy ? 'Saving Changes...' : 'Save Changes'}
                    </button>
                    <button
                      type="button"
                      className="btn btn--secondary"
                      disabled={profileBusy}
                      onClick={handleCancelProfileEdit}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </section>
          </div>
        )}

        {activeTab === 'security' && (
          <form onSubmit={handlePasswordSave} className="panel-card" style={{ maxWidth: '520px' }}>
            <h2 style={{ margin: '0 0 1.25rem', fontFamily: 'var(--font-serif)', fontSize: '1.5rem' }}>
              {user.hasPassword ? 'Change Password' : 'Set Account Password'}
            </h2>

            {user.hasPassword && (
              <div className="field-group">
                <label className="field-label" htmlFor="pw-current">
                  Current Password
                </label>
                <input
                  id="pw-current"
                  type="password"
                  className="input-field input-field--rect"
                  value={pwForm.currentPassword}
                  onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                  required
                />
              </div>
            )}

            <div className="field-group">
              <label className="field-label" htmlFor="pw-new">
                New Password (min 8 characters)
              </label>
              <input
                id="pw-new"
                type="password"
                className="input-field input-field--rect"
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                required
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="pw-confirm">
                Confirm New Password
              </label>
              <input
                id="pw-confirm"
                type="password"
                className="input-field input-field--rect"
                value={pwForm.confirmPassword}
                onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                required
              />
            </div>

            {pwStatus.text && (
              <p
                className={`form-feedback ${
                  pwStatus.type === 'ok' ? 'form-feedback--ok' : 'form-feedback--err'
                }`}
                style={{ marginBottom: '1rem' }}
              >
                {pwStatus.text}
              </p>
            )}

            <button type="submit" className="btn btn--primary" disabled={pwBusy}>
              {pwBusy ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}
      </div>

      {selectedOrder && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Order Details ${selectedOrder.orderId}`}
          onClick={() => setSelectedOrder(null)}
        >
          <div className="modal-card modal-card--wide" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="icon-btn"
              aria-label="Close order details"
              onClick={() => setSelectedOrder(null)}
              style={{ position: 'absolute', top: '1rem', right: '1rem' }}
            >
              <X size={20} />
            </button>

            <span className="eyebrow">Order Snapshot</span>
            <h2 className="section-title" style={{ fontSize: '1.85rem', marginBottom: '1rem' }}>
              {selectedOrder.orderId}
            </h2>

            <div className="order-meta-grid" style={{ marginBottom: '1.25rem' }}>
              <div>
                <span className="field-label">Order Status</span>
                <div>{selectedOrder.orderStatus}</div>
              </div>
              <div>
                <span className="field-label">Payment Status</span>
                <div>{selectedOrder.paymentStatus}</div>
              </div>
              <div>
                <span className="field-label">Total Amount</span>
                <div>${selectedOrder.totalAmount}</div>
              </div>
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <span className="field-label">Delivery Address</span>
              <p style={{ margin: '0.35rem 0 0', fontSize: '0.9rem', color: 'var(--color-ink-muted)' }}>
                {selectedOrder.deliveryAddress.fullName} · {selectedOrder.deliveryAddress.phone}
                <br />
                {selectedOrder.deliveryAddress.street}, {selectedOrder.deliveryAddress.area},{' '}
                {selectedOrder.deliveryAddress.city}, {selectedOrder.deliveryAddress.state} -{' '}
                {selectedOrder.deliveryAddress.pinCode}
              </p>
            </div>

            <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '1.5rem' }}>
              {selectedOrder.items.map((item) => (
                <div
                  key={item.productId}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '56px 1fr auto',
                    gap: '0.85rem',
                    alignItems: 'center',
                    paddingBottom: '0.65rem',
                    borderBottom: '1px solid var(--color-taupe-soft)',
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{ width: 56, height: 68, objectFit: 'cover', borderRadius: 4 }}
                  />
                  <div>
                    <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem' }}>
                      {item.name}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-taupe)' }}>
                      Qty {item.quantity} × ${item.unitPrice}
                    </div>
                  </div>
                  <strong style={{ fontFamily: 'var(--font-serif)', color: 'var(--color-burgundy)' }}>
                    ${item.lineTotal}
                  </strong>
                </div>
              ))}
            </div>

            <Link to={`/track/${selectedOrder.orderId}`} className="btn btn--primary">
              Open Status Timeline
            </Link>
          </div>
        </div>
      )}
    </main>
  );
}

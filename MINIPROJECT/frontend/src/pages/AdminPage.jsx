import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, MessageSquare, Package, Sparkles, Users } from 'lucide-react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { CustomSelect } from '../components/CustomSelect.jsx';

const ORDER_STATUS_OPTIONS = [
  'Order Placed',
  'Order Confirmed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

const PAYMENT_STATUS_OPTIONS = ['Pending', 'Paid', 'Refunded', 'Cancelled'];
const MESSAGE_STATUS_OPTIONS = ['Unread', 'Read', 'Replied'];

export function AdminPage() {
  const { user, loading, requestLogout, openAuthModal } = useAuth();
  const [tab, setTab] = useState('orders');

  const [orders, setOrders] = useState([]);
  const [orderSearch, setOrderSearch] = useState('');
  const [orderFilterStatus, setOrderFilterStatus] = useState('All');

  const [customers, setCustomers] = useState([]);
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerOrders, setCustomerOrders] = useState(null);

  const [messages, setMessages] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [subscriberSearch, setSubscriberSearch] = useState('');
  const [products, setProducts] = useState([]);

  const [feedback, setFeedback] = useState('');

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (!isAdmin) return;
    if (tab === 'orders') loadOrders();
    if (tab === 'products') loadProducts();
    if (tab === 'customers') loadCustomers();
    if (tab === 'messages') loadMessages();
    if (tab === 'newsletter') loadSubscribers();
  }, [isAdmin, tab]);

  const loadProducts = async () => {
    try {
      const res = await api.adminGetProducts();
      setProducts(res.products || []);
    } catch (err) {
      setFeedback(err.message);
    }
  };

  const handleProductToggleStock = async (prod) => {
    try {
      const res = await api.adminUpdateProduct(prod.id, { inStock: prod.inStock === false });
      setProducts((prev) => prev.map((p) => (p.id === prod.id ? res.product : p)));
      setFeedback(`Updated ${prod.name}`);
    } catch (err) {
      setFeedback(err.message);
    }
  };

  const loadOrders = async (search = orderSearch, status = orderFilterStatus) => {
    try {
      const res = await api.adminGetOrders({ search, status });
      setOrders(res.orders || []);
    } catch (err) {
      setFeedback(err.message);
    }
  };

  const loadCustomers = async (search = customerSearch) => {
    try {
      const res = await api.adminGetCustomers(search);
      setCustomers(res.customers || []);
    } catch (err) {
      setFeedback(err.message);
    }
  };

  const loadMessages = async () => {
    try {
      const res = await api.adminGetMessages();
      setMessages(res.messages || []);
    } catch (err) {
      setFeedback(err.message);
    }
  };

  const loadSubscribers = async (search = subscriberSearch) => {
    try {
      const res = await api.adminGetSubscribers(search);
      setSubscribers(res.subscribers || []);
    } catch (err) {
      setFeedback(err.message);
    }
  };

  const handleOrderUpdate = async (orderId, updates) => {
    let payload = { ...updates };
    if (updates.orderStatus === 'Cancelled') {
      const reason = window.prompt('Enter cancellation reason:');
      if (!reason || !reason.trim()) return;
      payload.cancellationReason = reason.trim();
    }
    try {
      const res = await api.adminUpdateOrder(orderId, payload);
      setOrders((prev) => prev.map((o) => (o.orderId === orderId ? res.order : o)));
      setFeedback(`Updated ${orderId}`);
    } catch (err) {
      setFeedback(err.message);
    }
  };

  const handleViewCustomerOrders = async (customer) => {
    try {
      const res = await api.adminGetCustomerOrders(customer.id);
      setCustomerOrders({ customer, orders: res.orders || [] });
    } catch (err) {
      setFeedback(err.message);
    }
  };

  const handleMessageStatus = async (id, status) => {
    try {
      const res = await api.adminUpdateMessageStatus(id, status);
      setMessages((prev) => prev.map((m) => (m._id === id ? res.messageItem : m)));
    } catch (err) {
      setFeedback(err.message);
    }
  };

  if (loading) {
    return (
      <main className="section section--cream">
        <div className="container">
          <div className="empty-state">Verifying administrator session...</div>
        </div>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="section section--cream">
        <div className="container" style={{ maxWidth: '620px' }}>
          <div className="panel-card" style={{ textAlign: 'center' }}>
            <span className="eyebrow">Restricted Area</span>
            <h1 className="section-title">Administrator Access Required</h1>
            <p className="lead-copy" style={{ margin: '0.75rem 0 1.5rem' }}>
              {user
                ? 'Your signed-in account does not have administrator permissions for the SÉVÉN dashboard.'
                : 'Sign in with your administrator SÉVÉN account to access orders, catalog, and studio inquiries.'}
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              {!user && (
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => openAuthModal('login', 'Sign in with your administrator credentials.')}
                >
                  Admin Sign In
                </button>
              )}
              <Link to="/" className={user ? 'btn btn--primary' : 'btn btn--ghost'}>
                Return Home
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="section section--cream">
      <div className="container">
        <div className="section-header-row" style={{ marginBottom: '1.5rem' }}>
          <div>
            <span className="eyebrow">Maison Operations</span>
            <h1 className="display-title" style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)' }}>
              Admin Dashboard
            </h1>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
            {feedback && <span className="status-pill status-pill--accent">{feedback}</span>}
            <button type="button" className="btn btn--secondary btn--sm" onClick={requestLogout}>
              Log Out
            </button>
          </div>
        </div>

        <div className="admin-nav-grid" role="tablist" aria-label="Admin dashboard sections">
          {[
            { id: 'orders', label: 'Orders', eyebrow: 'Fulfilment', meta: 'Manage & track', Icon: Package },
            { id: 'products', label: 'Products', eyebrow: 'Catalog', meta: 'Stock & pricing', Icon: Sparkles },
            { id: 'customers', label: 'Customers', eyebrow: 'Directory', meta: 'Profiles & history', Icon: Users },
            { id: 'messages', label: 'Contact Messages', eyebrow: 'Concierge', meta: 'Client inquiries', Icon: MessageSquare },
            { id: 'newsletter', label: 'Newsletter', eyebrow: 'Dispatches', meta: 'Subscriber list', Icon: Mail },
          ].map(({ id, label, eyebrow, meta, Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              className={`admin-nav-box ${tab === id ? 'is-active' : ''}`}
              onClick={() => setTab(id)}
            >
              <div className="admin-nav-icon" aria-hidden="true">
                <Icon size={19} strokeWidth={1.65} />
              </div>
              <div className="admin-nav-content">
                <span className="admin-nav-eyebrow">{eyebrow}</span>
                <span className="admin-nav-title">{label}</span>
                <span className="admin-nav-meta">{meta}</span>
              </div>
            </button>
          ))}
        </div>

        {tab === 'products' && (
          <section className="panel-card" style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Volume</th>
                  <th>Price</th>
                  <th>Availability</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {products.map((prod) => {
                  const available = prod.inStock !== false;
                  return (
                    <tr key={prod.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <img
                            src={prod.image}
                            alt={prod.name}
                            style={{ width: 42, height: 52, objectFit: 'cover', borderRadius: 4 }}
                          />
                          <span>{prod.name}</span>
                        </div>
                      </td>
                      <td>{prod.category}</td>
                      <td>{prod.volume}</td>
                      <td>${prod.price}</td>
                      <td>
                        <span className={`status-pill ${available ? 'status-pill--accent' : ''}`}>
                          {available ? 'In Stock' : 'Out of Stock'}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn--secondary btn--sm"
                          onClick={() => handleProductToggleStock(prod)}
                        >
                          {available ? 'Mark Out of Stock' : 'Mark In Stock'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        )}

        {tab === 'orders' && (
          <section>
            <div className="panel-card" style={{ marginBottom: '1.25rem' }}>
              <div className="admin-toolbar">
                <input
                  type="search"
                  className="input-field input-field--rect"
                  placeholder="Search by Order ID or customer email..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                />
                <CustomSelect
                  id="admin-order-filter"
                  value={orderFilterStatus}
                  options={['All', ...ORDER_STATUS_OPTIONS]}
                  onChange={(val) => {
                    setOrderFilterStatus(val);
                    loadOrders(orderSearch, val);
                  }}
                />
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={() => loadOrders(orderSearch, orderFilterStatus)}
                >
                  Search
                </button>
              </div>
            </div>

            {orders.length === 0 ? (
              <div className="empty-state">No orders found.</div>
            ) : (
              <div style={{ display: 'grid', gap: '1rem' }}>
                {orders.map((order) => (
                  <article key={order.orderId} className="panel-card">
                    <div className="order-card-header">
                      <div>
                        <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem' }}>
                          {order.orderId}
                        </strong>
                        <div style={{ fontSize: '0.84rem', color: 'var(--color-ink-muted)' }}>
                          {order.customerSnapshot?.name} ({order.customerSnapshot?.email}) ·{' '}
                          {new Date(order.createdAt).toLocaleString()}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--color-taupe)', marginTop: '0.25rem' }}>
                          Ship to: {order.deliveryAddress?.street}, {order.deliveryAddress?.area},{' '}
                          {order.deliveryAddress?.city}, {order.deliveryAddress?.state} -{' '}
                          {order.deliveryAddress?.pinCode} ({order.deliveryAddress?.phone})
                        </div>
                      </div>
                      <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '1.3rem', color: 'var(--color-burgundy)' }}>
                        ${order.totalAmount}
                      </strong>
                    </div>

                    <div style={{ margin: '0.85rem 0', fontSize: '0.88rem' }}>
                      {(order.items || []).map((i) => `${i.name} × ${i.quantity}`).join(' · ')}
                    </div>

                    <div className="admin-order-controls">
                      <CustomSelect
                        id={`status-${order.orderId}`}
                        label="Order Status"
                        value={order.orderStatus}
                        options={ORDER_STATUS_OPTIONS}
                        onChange={(val) => handleOrderUpdate(order.orderId, { orderStatus: val })}
                      />
                      <CustomSelect
                        id={`pay-${order.orderId}`}
                        label="Payment Status"
                        value={order.paymentStatus}
                        options={PAYMENT_STATUS_OPTIONS}
                        onChange={(val) => handleOrderUpdate(order.orderId, { paymentStatus: val })}
                      />
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {tab === 'customers' && (
          <section>
            <div className="panel-card" style={{ marginBottom: '1.25rem' }}>
              <div className="admin-toolbar">
                <input
                  type="search"
                  className="input-field input-field--rect"
                  placeholder="Search customers by name or email..."
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={() => loadCustomers(customerSearch)}
                >
                  Search
                </button>
              </div>
            </div>

            <div className="panel-card" style={{ overflowX: 'auto' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Mobile</th>
                    <th>Role</th>
                    <th>Orders</th>
                    <th>Total</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c) => (
                    <tr key={c.id}>
                      <td>{c.name}</td>
                      <td>{c.email}</td>
                      <td>{c.phone || '—'}</td>
                      <td>{c.role}</td>
                      <td>{c.orderCount}</td>
                      <td>${c.totalSpent}</td>
                      <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn--secondary btn--sm"
                          onClick={() => handleViewCustomerOrders(c)}
                        >
                          Order History
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {customerOrders && (
              <div className="panel-card" style={{ marginTop: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ margin: 0, fontFamily: 'var(--font-serif)' }}>
                    Orders for {customerOrders.customer.name}
                  </h3>
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() => setCustomerOrders(null)}
                  >
                    Close
                  </button>
                </div>
                {customerOrders.orders.length === 0 ? (
                  <p style={{ color: 'var(--color-ink-muted)' }}>No orders placed by this customer.</p>
                ) : (
                  <ul style={{ marginTop: '0.85rem', paddingLeft: '1.1rem' }}>
                    {customerOrders.orders.map((o) => (
                      <li key={o.orderId}>
                        <strong>{o.orderId}</strong> — ${o.totalAmount} · {o.orderStatus} (Payment:{' '}
                        {o.paymentStatus})
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>
        )}

        {tab === 'messages' && (
          <section style={{ display: 'grid', gap: '1rem' }}>
            {messages.length === 0 ? (
              <div className="empty-state">No contact messages submitted yet.</div>
            ) : (
              messages.map((m) => (
                <article key={m._id} className="panel-card">
                  <div className="order-card-header">
                    <div>
                      <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem' }}>
                        {m.subject || 'General Inquiry'}
                      </strong>
                      <div style={{ fontSize: '0.84rem', color: 'var(--color-ink-muted)' }}>
                        From {m.name} ({m.email}) · {new Date(m.createdAt).toLocaleString()}
                      </div>
                    </div>
                    <div style={{ width: '170px' }}>
                      <CustomSelect
                        id={`msg-${m._id}`}
                        value={m.status}
                        options={MESSAGE_STATUS_OPTIONS}
                        onChange={(val) => handleMessageStatus(m._id, val)}
                      />
                    </div>
                  </div>
                  <p style={{ margin: '0.85rem 0 0', whiteSpace: 'pre-wrap' }}>{m.message}</p>
                </article>
              ))
            )}
          </section>
        )}

        {tab === 'newsletter' && (
          <section>
            <div className="panel-card" style={{ marginBottom: '1.25rem' }}>
              <div className="admin-toolbar">
                <input
                  type="search"
                  className="input-field input-field--rect"
                  placeholder="Search subscriber email..."
                  value={subscriberSearch}
                  onChange={(e) => setSubscriberSearch(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={() => loadSubscribers(subscriberSearch)}
                >
                  Search
                </button>
              </div>
            </div>

            <div className="panel-card" style={{ overflowX: 'auto' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Email</th>
                    <th>Status</th>
                    <th>Subscribed Date</th>
                    <th>Unsubscribed Date</th>
                  </tr>
                </thead>
                <tbody>
                  {subscribers.map((s) => (
                    <tr key={s._id}>
                      <td>{s.email}</td>
                      <td>
                        <span
                          className={`status-pill ${
                            s.status === 'Subscribed' ? 'status-pill--accent' : ''
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>
                      <td>{new Date(s.subscribedAt).toLocaleString()}</td>
                      <td>
                        {s.unsubscribedAt ? new Date(s.unsubscribedAt).toLocaleString() : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

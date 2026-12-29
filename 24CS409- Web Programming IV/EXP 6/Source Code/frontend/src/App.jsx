import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import {
  Plane, Compass, Wallet, Video, UserRound, LogOut, Menu, Search, MapPin,
  ArrowRight, Sparkles, BedDouble, Utensils, Bus, LockKeyhole, Bell, Radio,
  Plus, X, Send
} from 'lucide-react';
import './App.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || API.replace(/\/api\/?$/, '');
const AuthContext = createContext(null);
const SocketContext = createContext(null);
const money = value => `₹${Number(value || 0).toLocaleString('en-IN')}`;
const imageFallback = 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900';

function useAuth() { return useContext(AuthContext); }
function useLive() { return useContext(SocketContext); }

function App() {
  const [token, setToken] = useState(localStorage.getItem('travelmate-token'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('travelmate-user') || 'null'));
  const [connected, setConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [toast, setToast] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [socketRef, setSocketRef] = useState(null);

  const signIn = data => {
    localStorage.setItem('travelmate-token', data.token);
    localStorage.setItem('travelmate-user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  };
  const signOut = () => {
    localStorage.removeItem('travelmate-token');
    localStorage.removeItem('travelmate-user');
    setToken(null);
    setUser(null);
  };

  useEffect(() => {
    if (!token) {
      setConnected(false);
      return;
    }
    const socket = io(SOCKET_URL, { transports: ['websocket', 'polling'] });
    setSocketRef(socket);
    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('travel:notification', note => {
      setNotifications(prev => [note, ...prev].slice(0, 15));
      setUnreadCount(c => c + 1);
      setToast(note);
    });
    socket.on('destination:updated', () => setRefreshKey(k => k + 1));
    return () => {
      socket.disconnect();
      setSocketRef(null);
    };
  }, [token]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  const markAllRead = () => setUnreadCount(0);
  const announce = message => {
    if (socketRef && message.trim()) {
      socketRef.emit('travel:announce', {
        title: `${user?.name?.split(' ')[0] || 'Traveller'} shared an update`,
        message: message.trim()
      });
    }
  };

  return (
    <AuthContext.Provider value={{ token, user, signIn, signOut }}>
      <SocketContext.Provider value={{ connected, notifications, unreadCount, markAllRead, toast, setToast, refreshKey, announce }}>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={token ? <Navigate to="/dashboard" replace /> : <AuthPage />} />
            <Route path="/register" element={token ? <Navigate to="/dashboard" replace /> : <AuthPage register />} />
            <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
            <Route path="/destinations" element={<Protected><Destinations /></Protected>} />
            <Route path="/destination/:id" element={<Protected><DestinationDetails /></Protected>} />
            <Route path="/budgets" element={<Protected><BudgetPlans /></Protected>} />
            <Route path="/videos" element={<Protected><TravelVideos /></Protected>} />
            <Route path="/profile" element={<Protected><Profile /></Protected>} />
            <Route path="*" element={<Navigate to={token ? '/dashboard' : '/'} replace />} />
          </Routes>
        </BrowserRouter>
      </SocketContext.Provider>
    </AuthContext.Provider>
  );
}

function Protected({ children }) { const { token } = useAuth(); return token ? children : <Navigate to="/" replace />; }

function AuthPage({ register = false }) {
  const { signIn } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async e => {
    e.preventDefault();
    setError('');
    if (register && form.password !== form.confirmPassword) return setError('Passwords do not match.');
    if (form.password.length < 8) return setError('Use a password with at least 8 characters.');
    setBusy(true);
    try {
      const { data } = await axios.post(
        `${API}/users/${register ? 'register' : 'login'}`,
        register ? { name: form.name, email: form.email, password: form.password } : { email: form.email, password: form.password }
      );
      signIn(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not connect to TravelMate. Check the backend and try again.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="auth-page">
      <section className="auth-photo">
        <div className="brand"><Plane /> TravelMate</div>
        <div className="auth-caption"><span className="eyebrow">THE WORLD IS WAITING</span><h1>Take the scenic route.</h1><p>Plan your next great escape, one thoughtful detail at a time.</p></div>
        <span className="photo-credit">A little further, a little freer.</span>
      </section>
      <section className="auth-panel">
        <div className="auth-box">
          <div className="auth-mark"><Compass /></div>
          <span className="eyebrow">YOUR JOURNEY STARTS HERE</span>
          <h2>{register ? 'Create your account' : 'Welcome back'}</h2>
          <p className="muted">{register ? 'Join TravelMate and start planning.' : 'Sign in to pick up where you left off.'}</p>
          <form onSubmit={submit} className="form-stack">
            {register && <label>Full name<input required minLength="2" autoComplete="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your name" /></label>}
            <label>Email address<input required type="email" autoComplete="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label>
            <label>Password<input required minLength="8" type="password" autoComplete={register ? 'new-password' : 'current-password'} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="At least 8 characters" /></label>
            {register && <label>Confirm password<input required type="password" autoComplete="new-password" value={form.confirmPassword} onChange={e => setForm({ ...form, confirmPassword: e.target.value })} placeholder="Enter password again" /></label>}
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button primary wide" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'} <ArrowRight size={17} /></button>
          </form>
          <p className="auth-switch">{register ? 'Already have an account?' : 'New to TravelMate?'} <a href={register ? '/' : '/register'}>{register ? 'Sign in' : 'Create an account'}</a></p>
          <p className="secure-note"><LockKeyhole size={14} /> Your account details are securely protected</p>
        </div>
      </section>
    </main>
  );
}

const nav = [{ to: '/dashboard', label: 'Overview', Icon: Compass }, { to: '/destinations', label: 'Destinations', Icon: MapPin }, { to: '/budgets', label: 'Budget plans', Icon: Wallet }, { to: '/videos', label: 'Travel videos', Icon: Video }, { to: '/profile', label: 'My profile', Icon: UserRound }];

function Shell({ children, title }) {
  const { user, signOut } = useAuth();
  const { connected, notifications, unreadCount, markAllRead, toast, setToast, announce } = useLive();
  const [open, setOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [noteInput, setNoteInput] = useState('');

  const toggleBell = () => {
    const next = !bellOpen;
    setBellOpen(next);
    if (next) markAllRead();
  };
  const sendBroadcast = e => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    announce(noteInput);
    setNoteInput('');
  };

  return (
    <div className="shell">
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <a className="side-brand" href="/dashboard"><span><Plane size={19} /></span> TravelMate</a>
        <p className="nav-label">YOUR SPACE</p>
        <nav>{nav.map(({ to, label, Icon }) => <a key={to} className={location.pathname === to ? 'active' : ''} href={to}><Icon size={18} />{label}</a>)}</nav>
        <div className="side-bottom">
          <div className="mini-avatar">{user?.name?.[0]?.toUpperCase() || 'T'}</div>
          <div className="side-user"><strong>{user?.name || 'Traveller'}</strong><span>Explorer</span></div>
          <button className="icon-button" aria-label="Log out" onClick={signOut}><LogOut size={17} /></button>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setOpen(!open)} aria-label="Toggle navigation"><Menu /></button>
          <span>{title}</span>
          <div className="topbar-actions">
            <span className={`live-pill ${connected ? 'online' : 'offline'}`}><Radio size={12} /> {connected ? 'Live' : 'Offline'}</span>
            <div className="bell-wrap">
              <button className="icon-button bell-btn" onClick={toggleBell} aria-label="Real-time notifications">
                <Bell size={17} />
                {unreadCount > 0 && <span className="bell-badge">{unreadCount}</span>}
              </button>
              {bellOpen && (
                <div className="notif-panel">
                  <div className="notif-head">
                    <strong>Live Travel Notifications</strong>
                    <button className="icon-button" onClick={() => setBellOpen(false)} aria-label="Close notifications"><X size={14} /></button>
                  </div>
                  <form className="notif-send" onSubmit={sendBroadcast}>
                    <input value={noteInput} onChange={e => setNoteInput(e.target.value)} placeholder="Broadcast live travel alert…" />
                    <button className="button primary" type="submit" aria-label="Send alert"><Send size={13} /></button>
                  </form>
                  <div className="notif-list">
                    {notifications.length === 0 ? <p className="notif-empty">No live notifications yet.</p> : notifications.map(n => (
                      <div key={n.id} className="notif-item"><strong>{n.title}</strong><p>{n.message}</p><small>{new Date(n.timestamp).toLocaleTimeString()}</small></div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <a className="top-user" href="/profile"><span className="mini-avatar">{user?.name?.[0]?.toUpperCase() || 'T'}</span><strong>{user?.name?.split(' ')[0] || 'Profile'}</strong></a>
          </div>
        </header>
        {children}
      </main>
      {toast && (
        <div className="live-toast" role="status">
          <div><strong>{toast.title}</strong><p>{toast.message}</p></div>
          <button className="icon-button" onClick={() => setToast(null)} aria-label="Dismiss notification"><X size={14} /></button>
        </div>
      )}
    </div>
  );
}

function useData(path, refreshKey = 0) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    setLoading(true);
    setError('');
    axios.get(`${API}${path}`)
      .then(r => setData(r.data.data || []))
      .catch(() => setError('We could not load this right now. Make sure the backend is running and try again.'))
      .finally(() => setLoading(false));
  }, [path, refreshKey]);
  return { data, loading, error };
}

function PageHeading({ eyebrow, title, text, action }) { return <div className="page-heading"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{text}</p></div>{action}</div>; }

function DestinationCard({ place }) {
  return (
    <article className="place-card">
      <a className="place-image" href={`/destination/${place._id}`}><img src={place.image || imageFallback} alt={place.name} /><span className="place-category">{place.category || 'Discover'}</span></a>
      <div className="place-body">
        <h3>{place.name}</h3>
        <p className="place-location"><MapPin size={14} />{place.location}</p>
        <div className="place-foot"><span>From <strong>{money(place.estimatedBudget)}</strong></span><a href={`/destination/${place._id}`} aria-label={`View ${place.name} details`}><ArrowRight size={17} /></a></div>
      </div>
    </article>
  );
}

function Dashboard() {
  const { user } = useAuth();
  const { refreshKey } = useLive();
  const { data: places, loading, error } = useData('/destinations', refreshKey);
  const [search, setSearch] = useState('');
  const filtered = places.filter(p => `${p.name} ${p.location}`.toLowerCase().includes(search.toLowerCase()));
  return (
    <Shell title="Your travel dashboard">
      <div className="page-content">
        <section className="welcome-banner">
          <div>
            <span className="eyebrow">MONDAY, DECEMBER 21</span>
            <h1>Where to next, {user?.name?.split(' ')[0] || 'traveller'}?</h1>
            <p>Find a place that feels like a story waiting to happen.</p>
            <form className="hero-search" onSubmit={e => { e.preventDefault(); location.href = `/destinations${search ? `?q=${encodeURIComponent(search)}` : ''}`; }}>
              <Search size={19} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search a destination or location" /><button className="button primary">Explore <ArrowRight size={16} /></button>
            </form>
            <span className="popular">Popular: Ooty · Goa · Kodaikanal · Munnar</span>
          </div>
        </section>
        <div className="section-title"><div><span className="eyebrow">HANDPICKED FOR YOU</span><h2>Popular destinations</h2></div><a className="text-link" href="/destinations">View all <ArrowRight size={16} /></a></div>
        {error ? <p className="notice error">{error}</p> : loading ? <p className="notice">Loading destinations…</p> : <div className="places-grid">{filtered.slice(0, 3).map(p => <DestinationCard key={p._id} place={p} />)}</div>}
        <div className="section-title experiences-title"><div><span className="eyebrow">MAKE IT YOURS</span><h2>Plan your kind of getaway</h2></div></div>
        <div className="quick-grid">
          <a className="quick-card" href="/budgets"><span className="quick-icon mint"><Wallet /></span><span><strong>Budget plans</strong><small>Make every rupee count</small></span><ArrowRight /></a>
          <a className="quick-card" href="/videos"><span className="quick-icon peach"><Video /></span><span><strong>Travel videos</strong><small>See the world through others</small></span><ArrowRight /></a>
          <a className="quick-card" href="/profile"><span className="quick-icon lilac"><UserRound /></span><span><strong>Your profile</strong><small>Manage your account</small></span><ArrowRight /></a>
        </div>
      </div>
    </Shell>
  );
}

function Destinations() {
  const { refreshKey } = useLive();
  const { data, loading, error } = useData('/destinations', refreshKey);
  const [q, setQ] = useState(new URLSearchParams(location.search).get('q') || '');
  const filtered = data.filter(p => `${p.name} ${p.location}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <Shell title="Explore destinations">
      <div className="page-content">
        <PageHeading eyebrow="FIND YOUR NEXT CHAPTER" title="Explore destinations" text="From quiet mountain mornings to sunlit coastlines, find your place." />
        <label className="search-field"><Search size={18} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by destination or location" /></label>
        {error ? <p className="notice error">{error}</p> : loading ? <p className="notice">Loading destinations…</p> : filtered.length ? <div className="places-grid destinations-grid">{filtered.map(p => <DestinationCard key={p._id} place={p} />)}</div> : <p className="empty-state">No destinations match “{q}”. Try another search.</p>}
      </div>
    </Shell>
  );
}

function DestinationDetails() {
  const { id } = useParams();
  const [place, setPlace] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    axios.get(`${API}/destinations`).then(r => setPlace((r.data.data || []).find(p => p._id === id) || null)).catch(() => setError('Could not load destination details.'));
  }, [id]);
  return (
    <Shell title="Destination details">
      <div className="page-content">{error ? <p className="notice error">{error}</p> : !place ? <p className="notice">Loading destination…</p> : (
        <><a className="back-link" href="/destinations">← All destinations</a>
          <div className="detail-hero"><img src={place.image || imageFallback} alt={place.name} /><div className="detail-overlay"><span className="eyebrow">{place.category || 'DESTINATION'}</span><h1>{place.name}</h1><p><MapPin size={17} />{place.location}</p></div></div>
          <div className="detail-copy"><div><span className="eyebrow">A PLACE TO REMEMBER</span><h2>Discover {place.name}</h2><p>{place.description || 'A beautiful destination ready for your next adventure.'}</p></div><aside className="estimate-card"><span>ESTIMATED TRIP BUDGET</span><strong>{money(place.estimatedBudget)}</strong><small>Plan a little. Explore a lot.</small><a className="button primary" href="/budgets">View budget plans <ArrowRight size={16} /></a></aside></div>
        </>
      )}</div>
    </Shell>
  );
}

function BudgetPlans() {
  const { refreshKey } = useLive();
  const [localRefresh, setLocalRefresh] = useState(0);
  const { data, loading, error } = useData('/budgets', refreshKey + localRefresh);
  const [selected, setSelected] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ destination: '', hotelCost: '', foodCost: '', transportCost: '', tips: '' });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const list = selected ? data.filter(b => b.destination === selected) : data;

  const submitBudget = async e => {
    e.preventDefault();
    setFormError('');
    setSuccessMsg('');
    if (!form.destination.trim() || form.hotelCost === '' || form.foodCost === '' || form.transportCost === '') {
      return setFormError('Please enter destination, hotel, food, and transport costs.');
    }
    setSaving(true);
    try {
      await axios.post(`${API}/budgets`, {
        destination: form.destination.trim(),
        hotelCost: Number(form.hotelCost),
        foodCost: Number(form.foodCost),
        transportCost: Number(form.transportCost),
        tips: form.tips.trim()
      });
      setForm({ destination: '', hotelCost: '', foodCost: '', transportCost: '', tips: '' });
      setShowForm(false);
      setSuccessMsg('Budget plan saved to MongoDB.');
      setLocalRefresh(r => r + 1);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not save budget plan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Shell title="Trip budget plans">
      <div className="page-content">
        <PageHeading
          eyebrow="TRAVEL WELL, SPEND WISELY"
          title="Trip budget plans"
          text="A clear view of the essentials helps you spend more time enjoying the journey."
          action={
            <div className="heading-actions">
              <label className="select-wrap"><span>DESTINATION</span><select value={selected} onChange={e => setSelected(e.target.value)}><option value="">All destinations</option>{[...new Set(data.map(b => b.destination))].map(d => <option key={d}>{d}</option>)}</select></label>
              <button className="button primary" onClick={() => { setShowForm(!showForm); setFormError(''); setSuccessMsg(''); }}><Plus size={16} /> Add budget plan</button>
            </div>
          }
        />
        {successMsg && <p className="form-success" role="status">{successMsg}</p>}
        {showForm && (
          <form className="upload-panel" onSubmit={submitBudget}>
            <div className="panel-head"><h2>Add a trip budget plan</h2><button type="button" className="icon-button" onClick={() => setShowForm(false)} aria-label="Close budget form"><X size={16} /></button></div>
            <div className="form-row">
              <label>Destination<input required value={form.destination} onChange={e => setForm({ ...form, destination: e.target.value })} placeholder="Ooty" /></label>
              <label>Hotel cost (₹)<input required type="number" min="0" value={form.hotelCost} onChange={e => setForm({ ...form, hotelCost: e.target.value })} placeholder="2000" /></label>
            </div>
            <div className="form-row">
              <label>Food cost (₹)<input required type="number" min="0" value={form.foodCost} onChange={e => setForm({ ...form, foodCost: e.target.value })} placeholder="1000" /></label>
              <label>Transport cost (₹)<input required type="number" min="0" value={form.transportCost} onChange={e => setForm({ ...form, transportCost: e.target.value })} placeholder="800" /></label>
            </div>
            <label>Travel tips (optional)<input value={form.tips} onChange={e => setForm({ ...form, tips: e.target.value })} placeholder="Book toy train tickets in advance." /></label>
            {formError && <p className="form-error">{formError}</p>}
            <button className="button primary" disabled={saving}>{saving ? 'Saving…' : 'Save budget plan'}</button>
          </form>
        )}
        {error ? <p className="notice error">{error}</p> : loading ? <p className="notice">Loading budget plans…</p> : list.length ? (
          <div className="budget-grid">{list.map(b => <article className="budget-card" key={b._id}><div className="budget-card-head"><span className="quick-icon mint"><Wallet /></span><span className="eyebrow">TRIP ESTIMATE</span></div><h2>{b.destination}</h2><div className="cost-list"><p><BedDouble size={17} />Hotel <strong>{money(b.hotelCost)}</strong></p><p><Utensils size={17} />Food <strong>{money(b.foodCost)}</strong></p><p><Bus size={17} />Transport <strong>{money(b.transportCost)}</strong></p></div><div className="budget-total"><span>ESTIMATED TOTAL</span><strong>{money(b.totalBudget)}</strong></div>{b.tips && <div className="tip-box"><Sparkles size={16} /><p>{b.tips}</p></div>}</article>)}</div>
        ) : <p className="empty-state">No budget plans found for this destination.</p>}
      </div>
    </Shell>
  );
}

function TravelVideos() {
  const { refreshKey } = useLive();
  const { data, loading, error } = useData('/videos', refreshKey);
  const [show, setShow] = useState(false);
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({ title: '', destination: '', url: '' });
  const submitVideo = async e => {
    e.preventDefault();
    setFormError('');
    const file = e.currentTarget.elements.videoFile.files[0];
    if (file) return setFormError('Raw file uploads need a storage provider. Add a hosted video URL to publish this video.');
    if (!form.url) return setFormError('Enter a hosted video URL to publish.');
    setSending(true);
    try {
      const response = await axios.post(`${API}/videos`, form);
      data.unshift(response.data.data);
      setForm({ title: '', destination: '', url: '' });
      setShow(false);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not save video details.');
    } finally {
      setSending(false);
    }
  };
  return (
    <Shell title="Travel videos">
      <div className="page-content">
        <PageHeading eyebrow="SEE IT BEFORE YOU GO" title="Travel videos" text="Get a feel for the places, people and little moments that make a trip." action={<button className="button primary" onClick={() => setShow(!show)}><Video size={17} /> Share a video</button>} />
        {show && <form className="upload-panel" onSubmit={submitVideo}><h2>Share a travel video</h2><p>Save a hosted video link to the TravelMate video library.</p><div className="form-row"><label>Video title<input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="A morning in Munnar" /></label><label>Destination<input required value={form.destination} onChange={e => setForm({ ...form, destination: e.target.value })} placeholder="Munnar" /></label></div><label>Hosted video URL<input required type="url" value={form.url} onChange={e => setForm({ ...form, url: e.target.value })} placeholder="https://…" /></label><label className="file-label">Choose a video file<input name="videoFile" type="file" accept="video/*" /></label>{formError && <p className="form-error">{formError}</p>}<button className="button primary" disabled={sending}>{sending ? 'Saving…' : 'Publish video'}</button></form>}
        {error ? <p className="notice error">{error}</p> : loading ? <p className="notice">Loading videos…</p> : data.length ? <div className="video-grid">{data.map(v => <article className="video-card" key={v._id}>{v.url ? <video controls poster={v.thumbnail || imageFallback}><source src={v.url} /></video> : <img src={v.thumbnail || imageFallback} alt="Travel video" />}<div><span className="eyebrow">{v.destination || 'TRAVEL STORY'}</span><h3>{v.title || 'A traveller’s story'}</h3></div></article>)}</div> : <div className="video-empty"><span className="quick-icon peach"><Video /></span><h2>Stories are waiting to be shared</h2><p>There are no videos yet. Share the first link when you are ready.</p><button className="button secondary" onClick={() => setShow(true)}>Share the first video</button></div>}
      </div>
    </Shell>
  );
}

function Profile() { const { user, signOut } = useAuth(); return <Shell title="My profile"><div className="page-content"><PageHeading eyebrow="YOUR TRAVELMATE ACCOUNT" title="My profile" text="Your account details and travel space." /><section className="profile-card"><div className="profile-avatar">{user?.name?.[0]?.toUpperCase() || 'T'}</div><div><span className="eyebrow">TRAVELMATE EXPLORER</span><h2>{user?.name || 'Traveller'}</h2><p>{user?.email || 'No email available'}</p><span className="member-chip">Member</span></div></section><button className="button secondary logout-button" onClick={signOut}><LogOut size={17} /> Log out</button></div></Shell>; }

export default App;

import { useState } from 'react';
import { AuthProvider, useAuth } from './auth.jsx';
import Overview from './Overview.jsx';
import Enquiries from './Enquiries.jsx';
import PoliciesAdmin from './PoliciesAdmin.jsx';
import ContentAdmin from './ContentAdmin.jsx';
import Users from './Users.jsx';

function Login() {
  const { login } = useAuth();
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      await login(u.trim(), p);
    } catch (ex) {
      setErr(ex.status === 429 ? 'Too many attempts. Wait 15 minutes and try again.' : ex.status === 0 || !ex.status ? 'The admin server is not running. Start the backend and try again.' : 'Username or password is incorrect.');
    } finally {
      setBusy(false);
      setP('');
    }
  };
  return (
    <div className="wrap grid min-h-[70vh] place-items-center py-16">
      <form onSubmit={submit} className="panel grid w-full max-w-sm gap-4 p-8" aria-labelledby="login-title">
        <h1 id="login-title" className="h-card">Admin sign in</h1>
        <div>
          <label htmlFor="u" className="field-label">Username</label>
          <input id="u" className="field" autoComplete="username" value={u} onChange={(e) => setU(e.target.value)} required />
        </div>
        <div>
          <label htmlFor="p" className="field-label">Password</label>
          <input id="p" type="password" className="field" autoComplete="current-password" value={p} onChange={(e) => setP(e.target.value)} required />
        </div>
        {err && <p className="field-error" role="alert">{err}</p>}
        <button className="btn-primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </div>
  );
}

const TABS = [
  ['overview', 'Overview', 'viewer'],
  ['enquiries', 'Enquiries', 'viewer'],
  ['policies', 'Policies', 'viewer'],
  ['content', 'Site text', 'editor'],
  ['users', 'Users', 'admin'],
];

function Dashboard() {
  const { session, logout, can } = useAuth();
  const [tab, setTab] = useState('overview');
  const Panel = { overview: Overview, enquiries: Enquiries, policies: PoliciesAdmin, content: ContentAdmin, users: Users }[tab];
  return (
    <div className="wrap py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl text-midnight">Admin</h1>
        <p className="text-[15px] text-slate">
          Signed in as <strong>{session.username}</strong> ({session.role}){' '}
          <button type="button" className="link ml-2" onClick={logout}>Sign out</button>
        </p>
      </div>
      <div role="tablist" aria-label="Admin sections" className="mt-6 flex flex-wrap gap-2 border-b border-midnight/10 pb-3">
        {TABS.filter(([, , r]) => can(r)).map(([id, name]) => (
          <button key={id} role="tab" type="button" aria-selected={tab === id} className="chip" aria-pressed={tab === id} onClick={() => setTab(id)}>{name}</button>
        ))}
      </div>
      <div role="tabpanel" className="mt-6"><Panel /></div>
    </div>
  );
}

function Gate() {
  const { session } = useAuth();
  return session ? <Dashboard /> : <Login />;
}

export default function Admin() {
  return (
    <AuthProvider>
      <meta name="robots" content="noindex, nofollow" />
      <Gate />
    </AuthProvider>
  );
}

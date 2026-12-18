import { useCallback, useEffect, useState } from 'react';
import { useAuth } from './auth.jsx';

export default function Users() {
  const { call, session } = useAuth();
  const [rows, setRows] = useState([]);
  const [f, setF] = useState({ username: '', password: '', role: 'editor' });
  const [msg, setMsg] = useState('');
  const load = useCallback(() => call('/admin/users').then(setRows), [call]);
  useEffect(() => { load(); }, [load]);
  const create = async (e) => {
    e.preventDefault();
    try {
      await call('/admin/users', { method: 'POST', body: f });
      setF({ username: '', password: '', role: 'editor' });
      setMsg('User added.');
      load();
    } catch (ex) { setMsg(`Not added: ${ex.message}`); }
  };
  const toggle = async (u) => { await call(`/admin/users/${u.id}`, { method: 'PATCH', body: { active: !u.active } }); load(); };
  return (
    <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
      <div className="overflow-x-auto rounded-panel border border-midnight/10 bg-white">
        <table className="w-full text-left text-[15px]">
          <thead className="bg-mist text-[14px] text-slate"><tr>{['Username', 'Role', 'Active', 'Last sign in', ''].map((h) => <th key={h} scope="col" className="p-3 font-semibold">{h}</th>)}</tr></thead>
          <tbody>{rows.map((u) => (
            <tr key={u.id} className="border-t border-midnight/10">
              <td className="p-3">{u.username}</td><td className="p-3">{u.role}</td><td className="p-3">{u.active ? 'Yes' : 'No'}</td>
              <td className="p-3 text-[14px] text-slate">{u.last_login_at ? new Date(u.last_login_at).toLocaleString('en-IN') : 'Never'}</td>
              <td className="p-3">{u.username !== session.username && <button type="button" className="link text-[14px]" onClick={() => toggle(u)}>{u.active ? 'Deactivate' : 'Activate'}</button>}</td>
            </tr>))}
          </tbody>
        </table>
      </div>
      <form onSubmit={create} className="panel grid content-start gap-3 p-5">
        <h2 className="font-semibold text-midnight">Add a user</h2>
        <label className="grid gap-1"><span className="field-label">Username</span><input className="field" value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} required minLength={3} maxLength={40} pattern="[a-zA-Z0-9_.\-]+" /></label>
        <label className="grid gap-1"><span className="field-label">Password (at least 12 characters)</span><input type="password" className="field" autoComplete="new-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required minLength={12} /></label>
        <label className="grid gap-1"><span className="field-label">Role</span>
          <select className="field" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>
            <option value="viewer">Viewer: read enquiries and policies</option>
            <option value="editor">Editor: also update enquiries, policies and text</option>
            <option value="admin">Admin: also manage users and delete enquiries</option>
          </select></label>
        {msg && <p role="status" className="text-[14px]">{msg}</p>}
        <button className="btn-primary btn-sm justify-self-start">Add user</button>
      </form>
    </div>
  );
}

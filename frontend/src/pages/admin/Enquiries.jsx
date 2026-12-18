import { useCallback, useEffect, useState } from 'react';
import { API_BASE } from '../../config/site.js';
import { useAuth } from './auth.jsx';

const STATUSES = ['new', 'contacted', 'follow-up', 'converted', 'closed'];
const fmt = (iso) => (iso ? new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '');

function Detail({ id, onChanged, onClose }) {
  const { call, can } = useAuth();
  const [e, setE] = useState(null);
  const [note, setNote] = useState('');
  const [msg, setMsg] = useState('');
  const load = useCallback(() => call(`/admin/enquiries/${id}`).then(setE), [call, id]);
  useEffect(() => { load(); }, [load]);
  if (!e) return <div className="skeleton h-64" />;

  const patch = async (body) => {
    await call(`/admin/enquiries/${id}`, { method: 'PATCH', body });
    setMsg('Saved.');
    load();
    onChanged();
  };
  const addNote = async (ev) => {
    ev.preventDefault();
    if (!note.trim()) return;
    await call(`/admin/enquiries/${id}/notes`, { method: 'POST', body: { body: note.trim() } });
    setNote('');
    load();
  };
  const del = async () => {
    if (!window.confirm(`Delete ${e.name}'s enquiry and its notes permanently? Use this when the person asks for their data to be removed.`)) return;
    await call(`/admin/enquiries/${id}`, { method: 'DELETE' });
    onChanged();
    onClose();
  };

  return (
    <section className="panel grid gap-4 p-6" aria-label={`Enquiry from ${e.name}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="h-card">{e.name}</h2>
          <p className="text-[14px] text-slate">Received {fmt(e.created_at)}</p>
        </div>
        <button type="button" className="btn-ghost btn-sm" onClick={onClose}>Close</button>
      </div>
      <dl className="grid gap-1 text-[15px]">
        <div className="dl-row"><dt>Mobile</dt><dd><a className="link" href={`tel:+91${e.mobile}`}>+91 {e.mobile}</a> <a className="link ml-3" href={`https://wa.me/91${e.mobile}`} target="_blank" rel="noopener noreferrer">WhatsApp</a></dd></div>
        <div className="dl-row"><dt>Interested in</dt><dd>{e.category || 'Not sure yet'}{e.policy_id ? `, ${e.policy_id}` : ''}</dd></div>
        <div className="dl-row"><dt>Language</dt><dd>{e.language === 'ta' ? 'Tamil' : 'English'}</dd></div>
        <div className="dl-row"><dt>Best time</dt><dd>{e.preferred_time}</dd></div>
        <div className="dl-row"><dt>Question</dt><dd className="whitespace-pre-wrap">{e.question || '—'}</dd></div>
      </dl>
      {can('editor') && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="st" className="field-label">Status</label>
            <select id="st" className="field" value={e.status} onChange={(ev) => patch({ status: ev.target.value })}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="fu" className="field-label">Follow up on</label>
            <input id="fu" type="date" className="field" value={e.follow_up_on || ''} onChange={(ev) => patch({ follow_up_on: ev.target.value || null })} />
          </div>
        </div>
      )}
      {msg && <p className="text-[14px] text-emerald-700" role="status">{msg}</p>}
      <div>
        <h3 className="font-semibold text-midnight">Notes</h3>
        <ul className="mt-2 grid gap-2">
          {e.notes.map((n) => (
            <li key={n.id} className="rounded-lg bg-mist px-4 py-3 text-[15px]">
              <p className="whitespace-pre-wrap">{n.body}</p>
              <p className="mt-1 text-[13px] text-slate">{n.author}, {fmt(n.created_at)}</p>
            </li>
          ))}
          {e.notes.length === 0 && <li className="text-[14px] text-slate">No notes yet.</li>}
        </ul>
        {can('editor') && (
          <form onSubmit={addNote} className="mt-3 grid gap-2">
            <label htmlFor="note" className="sr-only">Add a note</label>
            <textarea id="note" className="field min-h-[80px]" maxLength={2000} value={note} onChange={(ev) => setNote(ev.target.value)} placeholder="Called, will send Jeevan Labh quotation on Monday…" />
            <button className="btn-primary btn-sm justify-self-start">Add note</button>
          </form>
        )}
      </div>
      {can('admin') && <button type="button" className="justify-self-start text-[14px] text-red-700 underline" onClick={del}>Delete enquiry permanently</button>}
    </section>
  );
}

export default function Enquiries() {
  const { call, session, can } = useAuth();
  const [rows, setRows] = useState(null);
  const [f, setF] = useState({ q: '', status: '', due: false });
  const [open, setOpen] = useState(null);
  const [err, setErr] = useState('');

  const load = useCallback(() => {
    const qs = new URLSearchParams();
    if (f.q) qs.set('q', f.q);
    if (f.status) qs.set('status', f.status);
    if (f.due) qs.set('due', 'true');
    call(`/admin/enquiries?${qs}`).then(setRows).catch((e) => setErr(e.message));
  }, [call, f]);
  useEffect(() => { const h = setTimeout(load, 250); return () => clearTimeout(h); }, [load]);

  const exportCsv = async () => {
    const res = await fetch(`${API_BASE}/admin/enquiries/export.csv`, { headers: { Authorization: `Bearer ${session.token}` } });
    if (!res.ok) return setErr('Export failed.');
    const url = URL.createObjectURL(await res.blob());
    const a = Object.assign(document.createElement('a'), { href: url, download: `enquiries-${new Date().toISOString().slice(0, 10)}.csv` });
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-full max-w-xs">
          <label htmlFor="eq" className="field-label">Search name, mobile or question</label>
          <input id="eq" type="search" className="field" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} />
        </div>
        <div>
          <label htmlFor="es" className="field-label">Status</label>
          <select id="es" className="field" value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}>
            <option value="">All</option>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <label className="flex h-12 items-center gap-2 text-[15px]"><input type="checkbox" checked={f.due} onChange={(e) => setF({ ...f, due: e.target.checked })} /> Follow-ups due</label>
        {can('editor') && <button type="button" className="btn-ghost btn-sm ml-auto" onClick={exportCsv}>Export CSV</button>}
      </div>
      {err && <p className="field-error">{err}</p>}
      {open && <Detail id={open} onChanged={load} onClose={() => setOpen(null)} />}
      {!rows ? <div className="skeleton h-40" /> : rows.length === 0 ? (
        <p className="panel p-8 text-center text-slate">No enquiries match. New callback requests from the website appear here.</p>
      ) : (
        <div className="overflow-x-auto rounded-panel border border-midnight/10 bg-white">
          <table className="w-full min-w-[720px] text-left text-[15px]">
            <thead className="bg-mist text-[14px] text-slate">
              <tr>{['Received', 'Name', 'Mobile', 'Interest', 'Language', 'Status', 'Follow up'].map((h) => <th key={h} scope="col" className="p-3 font-semibold">{h}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-midnight/10 hover:bg-ivory">
                  <td className="p-3 text-slate">{fmt(r.created_at)}</td>
                  <td className="p-3"><button type="button" className="link" onClick={() => setOpen(r.id)}>{r.name}</button></td>
                  <td className="p-3 tabular-nums">{r.mobile}</td>
                  <td className="p-3">{r.category || '—'}</td>
                  <td className="p-3">{r.language}</td>
                  <td className="p-3">{r.status}</td>
                  <td className="p-3">{r.follow_up_on || ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { STRINGS } from '../../i18n/strings.js';
import { useAuth } from './auth.jsx';

// Lets editors change any site text in English and Tamil without a code change.
// Overrides are stored in the database and applied over the built-in text.
export default function ContentAdmin() {
  const { call } = useAuth();
  const [over, setOver] = useState({});
  const [q, setQ] = useState('');
  const [key, setKey] = useState('');
  const [draft, setDraft] = useState({ en: '', ta: '' });
  const [msg, setMsg] = useState('');
  useEffect(() => { call('/content').then(setOver).catch(() => {}); }, [call]);
  const keys = useMemo(() => Object.keys(STRINGS).filter((k) => !q || k.includes(q) || STRINGS[k].en.toLowerCase().includes(q.toLowerCase())), [q]);
  const pick = (k) => { setKey(k); setDraft({ en: over[k]?.en ?? STRINGS[k].en, ta: over[k]?.ta ?? STRINGS[k].ta }); setMsg(''); };
  const save = async (e) => {
    e.preventDefault();
    const r = await call(`/admin/content/${encodeURIComponent(key)}`, { method: 'PUT', body: draft });
    setOver((o) => ({ ...o, [key]: r }));
    setMsg('Saved.');
  };
  const reset = async () => {
    await call(`/admin/content/${encodeURIComponent(key)}`, { method: 'DELETE' });
    setOver((o) => { const n = { ...o }; delete n[key]; return n; });
    setDraft({ en: STRINGS[key].en, ta: STRINGS[key].ta });
    setMsg('Back to the built-in text.');
  };
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.3fr]">
      <div className="panel p-5">
        <label htmlFor="cq" className="field-label">Find text</label>
        <input id="cq" type="search" className="field" value={q} onChange={(e) => setQ(e.target.value)} />
        <ul className="mt-3 max-h-[60vh] overflow-y-auto text-[14px]">
          {keys.map((k) => (
            <li key={k}><button type="button" onClick={() => pick(k)} className={`w-full rounded px-2 py-1.5 text-left hover:bg-mist ${k === key ? 'bg-mist font-semibold' : ''}`}>
              {k} {over[k] && <span className="text-gold-deep">(edited)</span>}
              <span className="block truncate text-slate">{STRINGS[k].en}</span>
            </button></li>
          ))}
        </ul>
      </div>
      {key ? (
        <form onSubmit={save} className="panel grid content-start gap-4 p-5">
          <h2 className="font-semibold text-midnight">{key}</h2>
          <label className="grid gap-1"><span className="field-label">English</span><textarea className="field min-h-[100px]" value={draft.en} onChange={(e) => setDraft({ ...draft, en: e.target.value })} maxLength={2000} /></label>
          <label className="grid gap-1"><span className="field-label">Tamil</span><textarea lang="ta" className="field min-h-[100px]" value={draft.ta} onChange={(e) => setDraft({ ...draft, ta: e.target.value })} maxLength={2000} /></label>
          {msg && <p role="status" className="text-[14px]">{msg}</p>}
          <div className="flex gap-3"><button className="btn-primary btn-sm">Save text</button>{over[key] && <button type="button" className="btn-ghost btn-sm" onClick={reset}>Restore built-in text</button>}</div>
        </form>
      ) : <p className="panel p-8 text-slate">Choose a piece of text on the left to edit it in English and Tamil.</p>}
    </div>
  );
}

import { useCallback, useEffect, useMemo, useState } from 'react';
import { CATEGORIES, STATUSES, SUBCATEGORIES } from '../../data/taxonomy.js';
import { useAuth } from './auth.jsx';

const TEXT_FIELDS = [
  ['name', 'Name'], ['planNo', 'Plan number'], ['uin', 'UIN'], ['productType', 'Product type'], ['channel', 'Where to buy'],
  ['summary', 'Summary (English)', true], ['summaryTa', 'Summary (Tamil)', true], ['statusNote', 'Status note', true],
  ['loan', 'Policy loan', true], ['surrender', 'Surrender', true],
];
const SOURCE_FIELDS = [['productUrl', 'LIC product page'], ['brochureUrl', 'Brochure PDF'], ['policyDocUrl', 'Policy document PDF'], ['cisUrl', 'CIS PDF']];
const ELIG = ['minEntryAge', 'maxEntryAge', 'maturityAge', 'minSumAssured', 'maxSumAssured', 'policyTerm', 'premiumPaymentTerm', 'premiumFrequency'];
const BEN = ['death', 'maturity', 'survival', 'guaranteed', 'nonGuaranteed'];

function Editor({ p, onSaved, onClose }) {
  const { call, can } = useAuth();
  const [d, setD] = useState(() => JSON.parse(JSON.stringify(p)));
  const [msg, setMsg] = useState('');
  const ro = !can('editor');
  const set = (k, v) => setD((s) => ({ ...s, [k]: v }));
  const setIn = (grp, k, v) => setD((s) => ({ ...s, [grp]: { ...(s[grp] || {}), [k]: v } }));
  const save = async (e) => {
    e.preventDefault();
    try {
      const r = await call(`/admin/policies/${p.id}`, { method: 'PUT', body: d });
      setMsg('Saved. The public site shows this change when it is served by the backend.');
      onSaved(r);
    } catch (ex) {
      setMsg(`Not saved: ${ex.message}`);
    }
  };
  const input = (val, onChange, long) => long
    ? <textarea className="field min-h-[80px]" value={val || ''} onChange={(e) => onChange(e.target.value)} disabled={ro} />
    : <input className="field" value={val || ''} onChange={(e) => onChange(e.target.value)} disabled={ro} />;
  return (
    <form onSubmit={save} className="panel grid gap-4 p-6" aria-label={`Edit ${p.name}`}>
      <div className="flex items-start justify-between gap-3">
        <h2 className="h-card">{p.name}</h2>
        <button type="button" className="btn-ghost btn-sm" onClick={onClose}>Close</button>
      </div>
      <p className="rounded-lg bg-amber-50 px-4 py-3 text-[14px]">Change details only from LIC’s official documents, and update “Last verified” when you check. Leave a field as “Please confirm with LIC.” if the source doesn’t state it.</p>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="grid gap-1"><span className="field-label">Status</span>
          <select className="field" value={d.status} onChange={(e) => set('status', e.target.value)} disabled={ro}>
            {Object.keys(STATUSES).map((s) => <option key={s}>{s}</option>)}
          </select></label>
        <label className="grid gap-1"><span className="field-label">Category</span>
          <select className="field" value={d.category} onChange={(e) => set('category', e.target.value)} disabled={ro}>
            {CATEGORIES.filter((c) => !c.virtual).map((c) => <option key={c.id} value={c.id}>{c.en}</option>)}
          </select></label>
        <label className="grid gap-1"><span className="field-label">Type</span>
          <select className="field" value={d.subcategory} onChange={(e) => set('subcategory', e.target.value)} disabled={ro}>
            {Object.entries(SUBCATEGORIES).map(([k, v]) => <option key={k} value={k}>{v.en}</option>)}
          </select></label>
        <label className="grid gap-1"><span className="field-label">Last verified</span><input type="date" className="field" value={d.lastVerified || ''} onChange={(e) => set('lastVerified', e.target.value)} disabled={ro} /></label>
        <label className="flex items-center gap-2 pt-7 text-[15px]"><input type="checkbox" checked={!!d.marketLinked} onChange={(e) => set('marketLinked', e.target.checked)} disabled={ro} /> Market-linked</label>
      </div>
      {TEXT_FIELDS.map(([k, l, long]) => <label key={k} className="grid gap-1"><span className="field-label">{l}</span>{input(d[k], (v) => set(k, v), long)}</label>)}
      <fieldset className="grid gap-3"><legend className="font-semibold text-midnight">Official documents (brochures)</legend>
        {SOURCE_FIELDS.map(([k, l]) => <label key={k} className="grid gap-1"><span className="field-label">{l}</span>{input(d.sources?.[k], (v) => setIn('sources', k, v))}</label>)}
      </fieldset>
      {d.eligibility && <fieldset className="grid gap-3 sm:grid-cols-2"><legend className="font-semibold text-midnight">Eligibility</legend>
        {ELIG.map((k) => <label key={k} className="grid gap-1"><span className="field-label">{k}</span>{input(d.eligibility[k], (v) => setIn('eligibility', k, v))}</label>)}
      </fieldset>}
      {d.benefits && <fieldset className="grid gap-3"><legend className="font-semibold text-midnight">Benefits</legend>
        {BEN.map((k) => <label key={k} className="grid gap-1"><span className="field-label">{k}</span>{input(d.benefits[k], (v) => setIn('benefits', k, v), true)}</label>)}
      </fieldset>}
      <label className="grid gap-1"><span className="field-label">Key features (one per line)</span>
        <textarea className="field min-h-[120px]" value={(d.keyFeatures || []).join('\n')} onChange={(e) => set('keyFeatures', e.target.value.split('\n'))} disabled={ro} /></label>
      {msg && <p role="status" className="text-[14px]">{msg}</p>}
      {!ro && <button className="btn-primary justify-self-start">Save changes</button>}
    </form>
  );
}

export default function PoliciesAdmin() {
  const { call } = useAuth();
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [open, setOpen] = useState(null);
  const [err, setErr] = useState('');
  const load = useCallback(() => call('/admin/policies').then(setRows).catch((e) => setErr(e.message)), [call]);
  useEffect(() => { load(); }, [load]);
  const list = useMemo(() => (rows || []).filter((p) => (!status || p.status === status) && (!q || `${p.name} ${p.planNo} ${p.uin}`.toLowerCase().includes(q.toLowerCase()))), [rows, q, status]);
  if (err) return <p className="field-error">Couldn’t load policies: {err}</p>;
  if (!rows) return <div className="skeleton h-40" />;
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-full max-w-xs"><label htmlFor="pq" className="field-label">Search name, plan no. or UIN</label><input id="pq" type="search" className="field" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <div><label htmlFor="ps" className="field-label">Status</label>
          <select id="ps" className="field" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All</option>{Object.keys(STATUSES).map((s) => <option key={s}>{s}</option>)}</select></div>
        <p className="ml-auto text-[14px] text-slate">{list.length} of {rows.length}</p>
      </div>
      {open && <Editor key={open.id} p={open} onClose={() => setOpen(null)} onSaved={(r) => { setOpen(r); load(); }} />}
      <div className="overflow-x-auto rounded-panel border border-midnight/10 bg-white">
        <table className="w-full min-w-[720px] text-left text-[15px]">
          <thead className="bg-mist text-[14px] text-slate"><tr>{['Name', 'Plan', 'UIN', 'Category', 'Status', 'Edited'].map((h) => <th key={h} scope="col" className="p-3 font-semibold">{h}</th>)}</tr></thead>
          <tbody>
            {list.slice(0, 200).map((p) => (
              <tr key={p.id} className="border-t border-midnight/10 hover:bg-ivory">
                <td className="p-3"><button type="button" className="link text-left" onClick={() => setOpen(p)}>{p.name}</button></td>
                <td className="p-3">{p.planNo}</td><td className="p-3 tabular-nums">{p.uin}</td><td className="p-3">{p.category}</td><td className="p-3">{p.status}</td>
                <td className="p-3 text-[14px] text-slate">{p.edited ? 'Yes' : ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

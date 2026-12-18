import { useEffect, useState } from 'react';
import { useAuth } from './auth.jsx';

function Bars({ title, data }) {
  const entries = Object.entries(data || {}).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...entries.map(([, v]) => v));
  return (
    <section className="panel p-5">
      <h2 className="font-semibold text-midnight">{title}</h2>
      {entries.length === 0 ? <p className="mt-3 text-[14px] text-slate">No data yet.</p> : (
        <dl className="mt-3 grid gap-2 text-[14px]">
          {entries.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[9rem_1fr_2.5rem] items-center gap-3">
              <dt className="truncate" title={k}>{k || 'Not given'}</dt>
              <dd className="h-2.5 rounded-full bg-mist"><span className="block h-full rounded-full bg-royal" style={{ width: `${(v / max) * 100}%` }} /></dd>
              <dd className="text-right tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

export default function Overview() {
  const { call } = useAuth();
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { call('/admin/analytics').then(setD).catch((e) => setErr(e.message)); }, [call]);
  if (err) return <p className="field-error">Couldn’t load analytics: {err}</p>;
  if (!d) return <div className="skeleton h-40" />;
  const tiles = [['Total enquiries', d.enquiries.total], ['New', d.enquiries.by_status.new || 0], ['Follow-ups due', d.enquiries.followups_due], ['Last 30 days', d.enquiries.last_30_days]];
  return (
    <div className="grid gap-5">
      <div className="grid gap-px overflow-hidden rounded-panel border border-midnight/10 bg-midnight/10 sm:grid-cols-4">
        {tiles.map(([k, v]) => (
          <div key={k} className="bg-white p-5"><p className="text-[14px] text-slate">{k}</p><p className="mt-1 font-display text-3xl text-midnight">{v}</p></div>
        ))}
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <Bars title="Enquiries by status" data={d.enquiries.by_status} />
        <Bars title="Enquiries by interest" data={d.enquiries.by_category} />
        <Bars title="Preferred language" data={d.enquiries.by_language} />
        <Bars title="Most asked-about policies" data={d.enquiries.by_policy} />
        <Bars title="Catalogue by category" data={d.policies.by_category} />
        <Bars title="Catalogue by status" data={d.policies.by_status} />
      </div>
    </div>
  );
}

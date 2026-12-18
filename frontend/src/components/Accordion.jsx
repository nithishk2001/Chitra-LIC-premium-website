import Icon from './Icon.jsx';

export default function Accordion({ items }) {
  return (
    <div className="divide-y divide-midnight/10 border-y border-midnight/10">
      {items.map((it) => (
        <details key={it.q} className="group py-1">
          <summary className="flex min-h-[56px] items-center justify-between gap-6 py-3 text-left text-[17px] font-semibold text-midnight">
            <span>{it.q}</span>
            <Icon name="plus" className="acc-icon h-5 w-5 shrink-0 text-gold-deep" />
          </summary>
          <div className="max-w-prose pb-5 text-slate">{it.a}</div>
        </details>
      ))}
    </div>
  );
}

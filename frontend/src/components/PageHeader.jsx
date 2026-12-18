// Quiet page heading used on inner pages: navy band with a faint kolam corner.
import Kolam from './Kolam.jsx';

export default function PageHeader({ title, lead, children }) {
  return (
    <div className="relative overflow-hidden bg-royal text-ivory">
      <Kolam size={5} animate={false} className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 opacity-[0.15]" />
      <div className="wrap relative py-12 sm:py-16">
        <h1 className="h-display text-ivory">{title}</h1>
        {lead && <p className="lead mt-4 max-w-prose text-ivory/80">{lead}</p>}
        {children}
      </div>
    </div>
  );
}

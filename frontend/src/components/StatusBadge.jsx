const COLORS = {
  available: 'bg-emerald-100 text-emerald-800',
  occupied: 'bg-amber-100 text-amber-800',
  maintenance: 'bg-stone-200 text-stone-700',
  booked: 'bg-sky-100 text-sky-800',
  'checked-in': 'bg-emerald-100 text-emerald-800',
  'checked-out': 'bg-stone-200 text-stone-700',
  cancelled: 'bg-red-100 text-red-700',
  pending: 'bg-amber-100 text-amber-800',
  paid: 'bg-emerald-100 text-emerald-800',
  refunded: 'bg-purple-100 text-purple-800',
};

export default function StatusBadge({ value }) {
  if (!value) return <span className="text-stone-400">—</span>;
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${COLORS[value] || 'bg-stone-100'}`}>
      {value}
    </span>
  );
}

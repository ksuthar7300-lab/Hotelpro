import StatusBadge from './StatusBadge';
import { money } from '../utils';

const TONE = {
  single: 'from-stone-300 to-stone-200',
  double: 'from-emerald-200 to-teal-100',
  deluxe: 'from-amber-200 to-orange-100',
  suite: 'from-brand to-teal-700',
};

export default function RoomCard({ room, onBook, showStatus }) {
  const dark = room.type === 'suite';
  return (
    <div className="card flex flex-col overflow-hidden">
      {room.images && room.images[0] ? (
        <img src={room.images[0]} alt={`Room ${room.roomNumber}`} className="h-36 w-full object-cover" />
      ) : (
        <div className={`flex h-36 items-end justify-between bg-gradient-to-br p-4 ${TONE[room.type]}`}>
          <span className={`font-serif text-3xl font-semibold ${dark ? 'text-white' : 'text-brand'}`}>{room.roomNumber}</span>
          <span className={`text-xs font-medium uppercase tracking-widest ${dark ? 'text-white/80' : 'text-brand/70'}`}>
            {room.type}
          </span>
        </div>
      )}

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-semibold capitalize">{room.type} · Room {room.roomNumber}</h3>
          {showStatus && <StatusBadge value={room.status} />}
        </div>
        <p className="text-sm text-stone-600">{room.description || 'Comfortable stay with all essentials.'}</p>
        <div className="flex flex-wrap gap-1.5">
          {(room.amenities || []).slice(0, 5).map((a) => (
            <span key={a} className="rounded-full bg-stone-100 px-2 py-0.5 text-xs text-stone-600">{a}</span>
          ))}
        </div>
        <div className="mt-auto flex items-end justify-between pt-2">
          <div>
            <span className="text-xl font-semibold text-brand">{money(room.price)}</span>
            <span className="text-xs text-stone-500"> / night</span>
            <p className="text-xs text-stone-500">Sleeps {room.capacity}</p>
          </div>
          <button className="btn btn-primary" onClick={() => onBook(room)}>Book</button>
        </div>
      </div>
    </div>
  );
}

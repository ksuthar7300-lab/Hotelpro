import StatusBadge from './StatusBadge';
import { fmtDate, money } from '../utils';

// Staff-facing table. `onAct(kind, booking)` kinds: checkin | checkout | cancel | cash | refund
export default function BookingTable({ bookings, onAct, empty = 'Nothing here.' }) {
  if (!bookings.length) return <p className="px-4 py-6 text-sm text-stone-500">{empty}</p>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-stone-200 text-xs uppercase tracking-wide text-stone-500">
          <tr>
            <th className="px-4 py-2">Guest</th>
            <th className="px-4 py-2">Room</th>
            <th className="px-4 py-2">Stay</th>
            <th className="px-4 py-2">Total</th>
            <th className="px-4 py-2">Status</th>
            <th className="px-4 py-2">Payment</th>
            <th className="px-4 py-2 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100">
          {bookings.map((b) => (
            <tr key={b._id}>
              <td className="px-4 py-3">
                <div className="font-medium">{b.guest?.name}</div>
                <div className="text-xs text-stone-500">{b.guest?.email}</div>
              </td>
              <td className="px-4 py-3">{b.room?.roomNumber} <span className="text-xs capitalize text-stone-500">{b.room?.type}</span></td>
              <td className="whitespace-nowrap px-4 py-3">{fmtDate(b.checkIn)} → {fmtDate(b.checkOut)}</td>
              <td className="px-4 py-3">{money(b.totalPrice)}</td>
              <td className="px-4 py-3"><StatusBadge value={b.status} /></td>
              <td className="px-4 py-3"><StatusBadge value={b.payment?.status} /></td>
              <td className="px-4 py-3">
                <div className="flex flex-wrap justify-end gap-1.5">
                  {b.status === 'booked' && <button className="btn btn-primary btn-sm" onClick={() => onAct('checkin', b)}>Check in</button>}
                  {b.status === 'checked-in' && <button className="btn btn-primary btn-sm" onClick={() => onAct('checkout', b)}>Check out</button>}
                  {b.payment?.status === 'pending' && b.status !== 'cancelled' && (
                    <button className="btn btn-outline btn-sm" onClick={() => onAct('cash', b)}>Mark paid</button>
                  )}
                  {b.payment?.status === 'paid' && (
                    <button className="btn btn-outline btn-sm" onClick={() => onAct('refund', b)}>Refund</button>
                  )}
                  {b.status === 'booked' && <button className="btn btn-outline btn-sm text-red-600" onClick={() => onAct('cancel', b)}>Cancel</button>}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

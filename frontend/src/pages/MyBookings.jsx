import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { fmtDate, money, nightsBetween } from '../utils';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/bookings/mine');
      setBookings(data.bookings);
      setError('');
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (id, fn) => {
    setBusyId(id);
    try {
      await fn();
      await load();
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusyId('');
    }
  };

  const pay = (b) => act(b._id, () => api.post(`/payments/booking/${b._id}/pay`, { method: 'mock' }));
  const cancel = (b) => {
    if (window.confirm('Cancel this booking?')) act(b._id, () => api.patch(`/bookings/${b._id}/cancel`));
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-semibold">My bookings</h1>
      {error && <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <p className="py-10 text-center text-stone-500">Loading…</p>
      ) : bookings.length === 0 ? (
        <div className="card mt-6 p-10 text-center">
          <p className="text-stone-600">You have no bookings yet.</p>
          <Link to="/" className="btn btn-primary mt-4">Browse rooms</Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {bookings.map((b) => {
            const nights = nightsBetween(b.checkIn, b.checkOut);
            const payStatus = b.payment?.status;
            return (
              <div key={b._id} className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-semibold capitalize">{b.room?.type} · Room {b.room?.roomNumber}</h3>
                    <StatusBadge value={b.status} />
                    <StatusBadge value={payStatus} />
                  </div>
                  <p className="mt-1 text-sm text-stone-600">
                    {fmtDate(b.checkIn)} → {fmtDate(b.checkOut)} · {nights} night{nights === 1 ? '' : 's'} · {b.guestsCount} guest{b.guestsCount === 1 ? '' : 's'}
                  </p>
                  <p className="mt-1 font-semibold text-brand">{money(b.totalPrice)}</p>
                  {b.payment?.transactionId && <p className="text-xs text-stone-500">Ref {b.payment.transactionId}</p>}
                </div>

                <div className="flex gap-2">
                  {payStatus === 'pending' && b.status !== 'cancelled' && (
                    <button className="btn btn-primary" disabled={busyId === b._id} onClick={() => pay(b)}>Pay now</button>
                  )}
                  {b.status === 'booked' && (
                    <button className="btn btn-outline text-red-600" disabled={busyId === b._id} onClick={() => cancel(b)}>Cancel</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

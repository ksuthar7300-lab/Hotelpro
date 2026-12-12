import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api/client';
import BookingTable from '../components/BookingTable';
import { money } from '../utils';

const STATUSES = ['', 'booked', 'checked-in', 'checked-out', 'cancelled'];

function Stat({ label, value, sub }) {
  return (
    <div className="card p-5">
      <p className="text-xs font-medium uppercase tracking-wide text-stone-500">{label}</p>
      <p className="mt-1 font-serif text-3xl font-semibold text-brand">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-stone-500">{sub}</p>}
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [s, b] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/bookings', { params: status ? { status } : {} }),
      ]);
      setStats(s.data);
      setBookings(b.data.bookings);
      setError('');
    } catch (e) {
      setError(errMsg(e));
    }
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  const onAct = async (kind, b) => {
    try {
      if (kind === 'checkin') await api.patch(`/bookings/${b._id}/status`, { status: 'checked-in' });
      if (kind === 'checkout') await api.patch(`/bookings/${b._id}/status`, { status: 'checked-out' });
      if (kind === 'cash') await api.post(`/payments/booking/${b._id}/pay`, { method: 'cash' });
      if (kind === 'refund') {
        if (!window.confirm('Refund this payment?')) return;
        await api.post(`/payments/${b.payment._id}/refund`);
      }
      if (kind === 'cancel') {
        if (!window.confirm('Cancel this booking?')) return;
        await api.patch(`/bookings/${b._id}/cancel`);
      }
      await load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-semibold">Dashboard</h1>
      {error && <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      {!stats ? (
        !error && <p className="py-10 text-center text-stone-500">Loading…</p>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Stat label="Occupancy" value={`${stats.occupancyRate}%`} sub={`${stats.rooms.occupied} of ${stats.rooms.total - stats.rooms.maintenance} sellable rooms`} />
            <Stat label="In house" value={stats.inHouse} sub={`${stats.upcoming} upcoming`} />
            <Stat label="Revenue (paid)" value={money(stats.revenue)} sub={`${stats.pendingPayments} pending payments`} />
            <Stat label="Rooms" value={stats.rooms.total} sub={`${stats.rooms.available} free · ${stats.rooms.maintenance} maintenance`} />
          </div>

          <div className="card mt-8">
            <h2 className="px-4 pt-4 text-lg font-semibold">Arriving today</h2>
            <BookingTable bookings={stats.arrivals} onAct={onAct} empty="No arrivals scheduled for today." />
          </div>

          <div className="card mt-6">
            <h2 className="px-4 pt-4 text-lg font-semibold">Departing today / overdue</h2>
            <BookingTable bookings={stats.departures} onAct={onAct} empty="No departures due." />
          </div>
        </>
      )}

      <div className="card mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4">
          <h2 className="text-lg font-semibold">All bookings</h2>
          <select className="input w-auto capitalize" value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => <option key={s} value={s}>{s || 'All statuses'}</option>)}
          </select>
        </div>
        <BookingTable bookings={bookings} onAct={onAct} empty="No bookings found." />
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api/client';
import { useAuth } from '../context/AuthContext';
import RoomCard from '../components/RoomCard';
import BookingModal from '../components/BookingModal';
import { isoDay } from '../utils';

const TYPES = ['single', 'double', 'deluxe', 'suite'];
const EMPTY = { checkIn: '', checkOut: '', type: '', capacity: '', maxPrice: '' };

export default function Rooms() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [applied, setApplied] = useState(EMPTY);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const params = Object.fromEntries(Object.entries(applied).filter(([, v]) => v));
    setLoading(true);
    api
      .get('/rooms', { params })
      .then((r) => {
        setRooms(r.data.rooms);
        setError('');
      })
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));
  }, [applied]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const search = (e) => {
    e.preventDefault();
    if (!!form.checkIn !== !!form.checkOut) return setError('Pick both check-in and check-out dates');
    if (form.checkIn && form.checkOut <= form.checkIn) return setError('Check-out must be after check-in');
    setError('');
    setApplied(form);
  };

  const reset = () => {
    setForm(EMPTY);
    setApplied(EMPTY);
    setError('');
  };

  const onBook = (room) => {
    setNotice('');
    if (!user) return nav('/login', { state: { from: '/' } });
    if (user.role !== 'guest') return setNotice('Bookings are made from guest accounts. Log in as a guest to reserve a room.');
    setSelected(room);
  };

  return (
    <div>
      <section className="bg-brand text-white">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h1 className="max-w-xl text-4xl font-semibold leading-tight sm:text-5xl">Find a room that feels like arriving home.</h1>
          <p className="mt-3 max-w-lg text-white/80">Search live availability by date, compare room types and book in under a minute.</p>

          <form onSubmit={search} className="card mt-8 grid grid-cols-2 gap-3 p-4 text-ink md:grid-cols-6">
            <div className="col-span-1 md:col-span-1">
              <label className="label">Check-in</label>
              <input type="date" className="input" min={isoDay(0)} value={form.checkIn} onChange={set('checkIn')} />
            </div>
            <div className="col-span-1 md:col-span-1">
              <label className="label">Check-out</label>
              <input type="date" className="input" min={form.checkIn || isoDay(0)} value={form.checkOut} onChange={set('checkOut')} />
            </div>
            <div>
              <label className="label">Type</label>
              <select className="input capitalize" value={form.type} onChange={set('type')}>
                <option value="">Any</option>
                {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Guests</label>
              <input type="number" min="1" className="input" placeholder="Any" value={form.capacity} onChange={set('capacity')} />
            </div>
            <div>
              <label className="label">Max price</label>
              <input type="number" min="0" className="input" placeholder="Any" value={form.maxPrice} onChange={set('maxPrice')} />
            </div>
            <div className="col-span-2 flex items-end gap-2 md:col-span-1">
              <button className="btn btn-primary flex-1">Search</button>
              <button type="button" className="btn btn-outline" onClick={reset}>Reset</button>
            </div>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        {error && <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {notice && <p className="mb-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">{notice}</p>}

        {loading ? (
          <p className="py-10 text-center text-stone-500">Loading rooms…</p>
        ) : rooms.length === 0 ? (
          <p className="py-10 text-center text-stone-500">No rooms match those filters. Try different dates or reset.</p>
        ) : (
          <>
            <p className="mb-4 text-sm text-stone-500">
              {rooms.length} room{rooms.length === 1 ? '' : 's'}
              {applied.checkIn && ' available for your dates'}
            </p>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {rooms.map((r) => (
                <RoomCard key={r._id} room={r} onBook={onBook} showStatus={!applied.checkIn} />
              ))}
            </div>
          </>
        )}
      </section>

      {selected && (
        <BookingModal
          room={selected}
          dates={{ checkIn: applied.checkIn, checkOut: applied.checkOut }}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}

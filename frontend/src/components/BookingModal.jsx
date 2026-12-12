import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api/client';
import Modal from './Modal';
import { isoDay, money, nightsBetween } from '../utils';

export default function BookingModal({ room, dates, onClose }) {
  const nav = useNavigate();
  const [form, setForm] = useState({
    checkIn: dates.checkIn || isoDay(0),
    checkOut: dates.checkOut || isoDay(1),
    guestsCount: 1,
    notes: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const nights = nightsBetween(form.checkIn, form.checkOut);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api.post('/bookings', { roomId: room._id, ...form, guestsCount: Number(form.guestsCount) });
      nav('/my-bookings');
    } catch (err) {
      setError(errMsg(err));
      setBusy(false);
    }
  };

  return (
    <Modal title={`Book Room ${room.roomNumber}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Check-in</label>
            <input type="date" className="input" min={isoDay(0)} value={form.checkIn} onChange={set('checkIn')} required />
          </div>
          <div>
            <label className="label">Check-out</label>
            <input type="date" className="input" min={form.checkIn} value={form.checkOut} onChange={set('checkOut')} required />
          </div>
        </div>
        <div>
          <label className="label">Guests (max {room.capacity})</label>
          <input type="number" min="1" max={room.capacity} className="input" value={form.guestsCount} onChange={set('guestsCount')} />
        </div>
        <div>
          <label className="label">Notes (optional)</label>
          <textarea className="input" rows="2" value={form.notes} onChange={set('notes')} />
        </div>

        <div className="flex items-center justify-between rounded-lg bg-brand-light px-4 py-3 text-sm">
          <span>{nights} night{nights === 1 ? '' : 's'} × {money(room.price)}</span>
          <span className="text-lg font-semibold text-brand">{money(nights * room.price)}</span>
        </div>

        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        <button className="btn btn-primary w-full" disabled={busy || nights < 1}>
          {busy ? 'Booking…' : 'Confirm booking'}
        </button>
      </form>
    </Modal>
  );
}

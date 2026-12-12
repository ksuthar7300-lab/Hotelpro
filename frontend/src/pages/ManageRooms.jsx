import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { money } from '../utils';

const TYPES = ['single', 'double', 'deluxe', 'suite'];
const STATUSES = ['available', 'occupied', 'maintenance'];
const BLANK = { roomNumber: '', type: 'single', price: '', capacity: 2, status: 'available', description: '', amenities: '', image: '' };

export default function ManageRooms() {
  const { user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [editing, setEditing] = useState(null); // null | room | 'new'
  const [form, setForm] = useState(BLANK);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/rooms/all');
      setRooms(data.rooms);
      setError('');
    } catch (e) {
      setError(errMsg(e));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const open = (room) => {
    setFormError('');
    if (room) {
      setForm({ ...room, amenities: (room.amenities || []).join(', '), image: room.images?.[0] || '' });
      setEditing(room);
    } else {
      setForm(BLANK);
      setEditing('new');
    }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setFormError('');
    const payload = {
      roomNumber: form.roomNumber,
      type: form.type,
      price: Number(form.price),
      capacity: Number(form.capacity),
      status: form.status,
      description: form.description,
      amenities: form.amenities.split(',').map((s) => s.trim()).filter(Boolean),
      images: form.image ? [form.image] : [],
    };
    try {
      if (editing === 'new') await api.post('/rooms', payload);
      else await api.put(`/rooms/${editing._id}`, payload);
      setEditing(null);
      load();
    } catch (err) {
      setFormError(errMsg(err));
    }
  };

  const remove = async (room) => {
    if (!window.confirm(`Delete room ${room.roomNumber}?`)) return;
    try {
      await api.delete(`/rooms/${room._id}`);
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Manage rooms</h1>
        <button className="btn btn-primary" onClick={() => open(null)}>+ Add room</button>
      </div>
      {error && <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="card mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-200 text-xs uppercase tracking-wide text-stone-500">
            <tr>
              <th className="px-4 py-2">Room</th>
              <th className="px-4 py-2">Type</th>
              <th className="px-4 py-2">Price / night</th>
              <th className="px-4 py-2">Sleeps</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {rooms.map((r) => (
              <tr key={r._id}>
                <td className="px-4 py-3 font-medium">{r.roomNumber}</td>
                <td className="px-4 py-3 capitalize">{r.type}</td>
                <td className="px-4 py-3">{money(r.price)}</td>
                <td className="px-4 py-3">{r.capacity}</td>
                <td className="px-4 py-3"><StatusBadge value={r.status} /></td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1.5">
                    <button className="btn btn-outline btn-sm" onClick={() => open(r)}>Edit</button>
                    {user.role === 'admin' && (
                      <button className="btn btn-outline btn-sm text-red-600" onClick={() => remove(r)}>Delete</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rooms.length === 0 && !error && <p className="px-4 py-6 text-sm text-stone-500">No rooms yet.</p>}
      </div>

      {editing && (
        <Modal title={editing === 'new' ? 'Add room' : `Edit room ${editing.roomNumber}`} onClose={() => setEditing(null)}>
          <form onSubmit={save} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Room number</label>
                <input className="input" value={form.roomNumber} onChange={set('roomNumber')} required />
              </div>
              <div>
                <label className="label">Type</label>
                <select className="input capitalize" value={form.type} onChange={set('type')}>
                  {TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Price / night</label>
                <input type="number" min="0" className="input" value={form.price} onChange={set('price')} required />
              </div>
              <div>
                <label className="label">Capacity</label>
                <input type="number" min="1" className="input" value={form.capacity} onChange={set('capacity')} required />
              </div>
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input capitalize" value={form.status} onChange={set('status')}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Description</label>
              <textarea className="input" rows="2" value={form.description || ''} onChange={set('description')} />
            </div>
            <div>
              <label className="label">Amenities (comma separated)</label>
              <input className="input" value={form.amenities} onChange={set('amenities')} />
            </div>
            <div>
              <label className="label">Image URL (optional)</label>
              <input className="input" value={form.image} onChange={set('image')} />
            </div>
            {formError && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>}
            <button className="btn btn-primary w-full">Save room</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

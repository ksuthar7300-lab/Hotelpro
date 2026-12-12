import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import { fmtDate } from '../utils';

const ROLES = ['guest', 'staff', 'admin'];
const BLANK = { name: '', email: '', password: '', phone: '', role: 'staff' };

export default function ManageUsers() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState('');
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(BLANK);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/users', { params: filter ? { role: filter } : {} });
      setUsers(data.users);
      setError('');
    } catch (e) {
      setError(errMsg(e));
    }
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  const patch = async (u, body) => {
    try {
      await api.patch(`/users/${u._id}`, body);
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const create = async (e) => {
    e.preventDefault();
    setFormError('');
    try {
      await api.post('/users', form);
      setAdding(false);
      setForm(BLANK);
      load();
    } catch (err) {
      setFormError(errMsg(err));
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-3xl font-semibold">Users</h1>
        <div className="flex gap-2">
          <select className="input w-auto capitalize" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">All roles</option>
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          <button className="btn btn-primary" onClick={() => setAdding(true)}>+ Add user</button>
        </div>
      </div>
      {error && <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="card mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-200 text-xs uppercase tracking-wide text-stone-500">
            <tr>
              <th className="px-4 py-2">Name</th>
              <th className="px-4 py-2">Email</th>
              <th className="px-4 py-2">Role</th>
              <th className="px-4 py-2">Joined</th>
              <th className="px-4 py-2">Active</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {users.map((u) => {
              const self = u._id === me._id;
              return (
                <tr key={u._id} className={u.isActive ? '' : 'opacity-60'}>
                  <td className="px-4 py-3 font-medium">{u.name}{self && <span className="ml-1 text-xs text-stone-400">(you)</span>}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3">
                    <select
                      className="input w-auto py-1 capitalize"
                      value={u.role}
                      disabled={self}
                      onChange={(e) => patch(u, { role: e.target.value })}
                    >
                      {ROLES.map((r) => <option key={r}>{r}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3">{fmtDate(u.createdAt)}</td>
                  <td className="px-4 py-3">
                    <button className="btn btn-outline btn-sm" disabled={self} onClick={() => patch(u, { isActive: !u.isActive })}>
                      {u.isActive ? 'Disable' : 'Enable'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {users.length === 0 && !error && <p className="px-4 py-6 text-sm text-stone-500">No users found.</p>}
      </div>

      {adding && (
        <Modal title="Add user" onClose={() => setAdding(false)}>
          <form onSubmit={create} className="space-y-3">
            <div>
              <label className="label">Name</label>
              <input className="input" value={form.name} onChange={set('name')} required />
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" className="input" value={form.email} onChange={set('email')} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Role</label>
                <select className="input capitalize" value={form.role} onChange={set('role')}>
                  {ROLES.map((r) => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Phone</label>
                <input className="input" value={form.phone} onChange={set('phone')} />
              </div>
            </div>
            <div>
              <label className="label">Temporary password</label>
              <input type="password" minLength="6" className="input" value={form.password} onChange={set('password')} required />
            </div>
            {formError && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>}
            <button className="btn btn-primary w-full">Create user</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

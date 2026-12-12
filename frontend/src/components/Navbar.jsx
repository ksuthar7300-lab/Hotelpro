import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const linkCls = ({ isActive }) =>
  `rounded-md px-3 py-1.5 text-sm font-medium transition ${
    isActive ? 'bg-brand-light text-brand' : 'text-stone-600 hover:text-brand'
  }`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const isStaff = user && (user.role === 'staff' || user.role === 'admin');

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3">
        <Link to="/" className="mr-4 font-serif text-xl font-semibold text-brand">
          Hotel<span className="text-gold">Pro</span>
        </Link>

        <nav className="flex flex-1 flex-wrap items-center gap-1">
          <NavLink to="/" end className={linkCls}>Rooms</NavLink>
          {user && user.role === 'guest' && <NavLink to="/my-bookings" className={linkCls}>My bookings</NavLink>}
          {isStaff && <NavLink to="/dashboard" className={linkCls}>Dashboard</NavLink>}
          {isStaff && <NavLink to="/manage/rooms" className={linkCls}>Manage rooms</NavLink>}
          {user && user.role === 'admin' && <NavLink to="/manage/users" className={linkCls}>Users</NavLink>}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <span className="hidden text-sm text-stone-600 sm:block">
                {user.name} <span className="rounded bg-stone-100 px-1.5 py-0.5 text-xs uppercase">{user.role}</span>
              </span>
              <button
                className="btn btn-outline btn-sm"
                onClick={async () => {
                  await logout();
                  nav('/');
                }}
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">Log in</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

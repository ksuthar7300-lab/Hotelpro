import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Rooms from './pages/Rooms';
import Login from './pages/Login';
import Register from './pages/Register';
import MyBookings from './pages/MyBookings';
import Dashboard from './pages/Dashboard';
import ManageRooms from './pages/ManageRooms';
import ManageUsers from './pages/ManageUsers';

const STAFF = ['staff', 'admin'];

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Rooms />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/my-bookings" element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute roles={STAFF}><Dashboard /></ProtectedRoute>} />
          <Route path="/manage/rooms" element={<ProtectedRoute roles={STAFF}><ManageRooms /></ProtectedRoute>} />
          <Route path="/manage/users" element={<ProtectedRoute roles={['admin']}><ManageUsers /></ProtectedRoute>} />
          <Route path="*" element={<p className="p-10 text-center text-stone-500">Page not found.</p>} />
        </Routes>
      </main>
      <footer className="border-t border-stone-200 py-6 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} HotelPro
      </footer>
    </div>
  );
}

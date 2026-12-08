import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-1.5 text-sm font-medium ${
    isActive ? 'bg-orange-600 text-white' : 'text-gray-700 hover:bg-orange-100'
  }`;

export default function AdminLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="text-lg font-bold text-orange-600">Admin</span>
            <NavLink to="/admin" end className={linkClass}>
              Orders
            </NavLink>
            <NavLink to="/admin/inventory" className={linkClass}>
              Inventory
            </NavLink>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-gray-500 sm:inline">{user.name}</span>
            <button
              onClick={logout}
              className="rounded-lg bg-gray-900 px-3 py-1.5 text-white hover:bg-gray-700"
            >
              Log out
            </button>
          </div>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
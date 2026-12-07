import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="bg-white shadow">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-xl font-bold text-orange-600">
          🍕 Pizza Palace
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <Link to="/build" className="font-medium text-gray-700 hover:text-orange-600">
            Build your own
          </Link>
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
  );
}
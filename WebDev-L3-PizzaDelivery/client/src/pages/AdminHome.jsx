import { useAuth } from '../AuthContext.jsx';

export default function AdminHome() {
  const { user, logout } = useAuth();

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">Admin: {user.name}</h1>
      <p className="mt-2 text-gray-600">Inventory and orders are coming in step 7C.</p>
      <button onClick={logout} className="mt-4 rounded-lg bg-gray-900 px-4 py-2 text-white">
        Log out
      </button>
    </div>
  );
}
import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { formatNaira } from '../format.js';
import { Alert } from '../components/ui.jsx';

const FILTERS = [
  { value: '', label: 'All' },
  { value: 'received', label: 'Received' },
  { value: 'in_kitchen', label: 'In the kitchen' },
  { value: 'sent_to_delivery', label: 'Sent to delivery' },
];

const NEXT = {
  received: { status: 'in_kitchen', label: 'Send to kitchen' },
  in_kitchen: { status: 'sent_to_delivery', label: 'Send to delivery' },
};

const STATUS_LABELS = {
  received: 'Received',
  in_kitchen: 'In the kitchen',
  sent_to_delivery: 'Sent to delivery',
};

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const query = filter ? `?status=${filter}` : '';
        const data = await api(`/admin/orders${query}`);
        if (active) {
          setOrders(data.orders);
          setError('');
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    const timer = setInterval(load, 5000);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [filter]);

  const advance = async (order) => {
    const next = NEXT[order.status];
    setUpdatingId(order.id);
    setError('');
    try {
      const data = await api(`/admin/orders/${order.id}/status`, {
        method: 'PATCH',
        body: { status: next.status },
      });
      setOrders((current) =>
        current.map((item) => (item.id === order.id ? { ...item, ...data.order } : item))
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-gray-900">Incoming orders</h1>

      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            onClick={() => setFilter(item.value)}
            className={`rounded-full px-3 py-1 text-sm ${
              filter === item.value
                ? 'bg-orange-600 text-white'
                : 'bg-white text-gray-700 shadow hover:bg-orange-100'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <Alert>{error}</Alert>

      {loading ? (
        <p className="text-gray-500">Loading orders...</p>
      ) : orders.length === 0 ? (
        <p className="text-gray-500">No paid orders here yet.</p>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => {
            const next = NEXT[order.status];
            return (
              <li key={order.id} className="rounded-2xl bg-white p-5 shadow">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-gray-900">
                      {order.name} × {order.quantity}
                    </p>
                    <p className="text-xs text-gray-500">
                      {order.summary.base}, {order.summary.sauce}, {order.summary.cheese}
                      {order.summary.vegetables.length > 0 &&
                        `, ${order.summary.vegetables.join(', ')}`}
                    </p>
                    <p className="mt-1 text-sm text-gray-600">
                      {order.customer
                        ? `${order.customer.name} (${order.customer.email})`
                        : 'Unknown customer'}
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-orange-600">{formatNaira(order.totalKobo)}</p>
                    <span className="mt-1 inline-block rounded-full bg-orange-100 px-3 py-1 text-xs font-medium text-orange-800">
                      {STATUS_LABELS[order.status]}
                    </span>
                  </div>
                </div>

                {next && (
                  <button
                    onClick={() => advance(order)}
                    disabled={updatingId === order.id}
                    className="mt-4 rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
                  >
                    {updatingId === order.id ? 'Updating...' : next.label}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
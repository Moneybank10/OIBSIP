import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { formatNaira } from '../format.js';

const STEPS = [
  { key: 'received', label: 'Order received' },
  { key: 'in_kitchen', label: 'In the kitchen' },
  { key: 'sent_to_delivery', label: 'Sent to delivery' },
];

function StatusTracker({ status }) {
  const current = STEPS.findIndex((step) => step.key === status);

  return (
    <ol className="mt-3 flex gap-2 text-xs">
      {STEPS.map((step, index) => (
        <li
          key={step.key}
          className={`flex-1 rounded-full px-2 py-1 text-center ${
            index <= current ? 'bg-orange-600 text-white' : 'bg-gray-200 text-gray-500'
          }`}
        >
          {step.label}
        </li>
      ))}
    </ol>
  );
}

export default function OrdersList() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const data = await api('/orders');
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
  }, []);

  if (loading) return <p className="text-gray-500">Loading your orders...</p>;
  if (error) return <p className="text-red-600">{error}</p>;
  if (orders.length === 0) {
    return <p className="text-gray-500">You have no orders yet. Pick a pizza above!</p>;
  }

  return (
    <ul className="space-y-4">
      {orders.map((order) => (
        <li key={order.id} className="rounded-2xl bg-white p-5 shadow">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-semibold text-gray-900">
                {order.name} × {order.quantity}
              </p>
              <p className="text-xs text-gray-500">
                {order.summary.base}, {order.summary.sauce}, {order.summary.cheese}
                {order.summary.vegetables.length > 0 && `, ${order.summary.vegetables.join(', ')}`}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                {new Date(order.createdAt).toLocaleString()}
              </p>
            </div>
            <p className="font-bold text-orange-600">{formatNaira(order.totalKobo)}</p>
          </div>

          {order.payment.status === 'paid' ? (
            <StatusTracker status={order.status} />
          ) : (
            <div className="mt-3 flex items-center justify-between rounded-lg bg-yellow-50 px-3 py-2 text-sm text-yellow-800">
              <span>Awaiting payment</span>
              <Link to={`/orders/${order.id}`} className="font-medium underline">
                Pay now
              </Link>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { formatNaira } from '../format.js';
import { Alert } from '../components/ui.jsx';

export default function OrderSummary() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    api(`/orders/${id}`)
      .then((data) => setOrder(data.order))
      .catch((err) => setError(err.message));
  }, [id]);

  const pay = async () => {
    setError('');
    setPaying(true);
    try {
      const data = await api(`/orders/${id}/pay`, { method: 'POST' });
      window.location.href = data.authorizationUrl;
    } catch (err) {
      setError(err.message);
      setPaying(false);
    }
  };

  if (!order) {
    return error ? <Alert>{error}</Alert> : <p className="text-gray-500">Loading order...</p>;
  }

  const { summary } = order;
  const isPaid = order.payment.status === 'paid';

  return (
    <div className="mx-auto max-w-lg rounded-2xl bg-white p-6 shadow">
      <h1 className="mb-4 text-2xl font-bold text-gray-900">Order summary</h1>
      <Alert>{error}</Alert>

      <p className="text-lg font-semibold text-gray-900">
        {order.name} × {order.quantity}
      </p>
      <ul className="mt-2 space-y-1 text-sm text-gray-600">
        <li>Base: {summary.base}</li>
        <li>Sauce: {summary.sauce}</li>
        <li>Cheese: {summary.cheese}</li>
        <li>Vegetables: {summary.vegetables.length > 0 ? summary.vegetables.join(', ') : 'None'}</li>
      </ul>

      <div className="mt-4 border-t pt-4 text-sm text-gray-700">
        <div className="flex justify-between">
          <span>Price each</span>
          <span>{formatNaira(order.unitPriceKobo)}</span>
        </div>
        <div className="mt-1 flex justify-between text-lg font-bold text-gray-900">
          <span>Total</span>
          <span>{formatNaira(order.totalKobo)}</span>
        </div>
      </div>

      {isPaid ? (
        <p className="mt-6 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
          This order has been paid.
        </p>
      ) : (
        <button
          onClick={pay}
          disabled={paying}
          className="mt-6 w-full rounded-lg bg-orange-600 px-4 py-3 font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
        >
          {paying ? 'Redirecting to Paystack...' : 'Pay with Paystack'}
        </button>
      )}

      <Link to="/" className="mt-4 inline-block text-sm text-orange-600 hover:underline">
        Back to menu
      </Link>
    </div>
  );
}
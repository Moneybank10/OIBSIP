import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { Alert } from '../components/ui.jsx';

export default function PaymentCallback() {
  const [params] = useSearchParams();
  const reference = params.get('reference');
  const started = useRef(false);
  const [result, setResult] = useState({ status: 'checking', message: 'Confirming your payment...' });

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    if (!reference) {
      setResult({ status: 'error', message: 'No payment reference was found in this link.' });
      return;
    }

    api('/payments/verify', { method: 'POST', body: { reference } })
      .then((data) => {
        if (data.order.payment.status === 'paid') {
          setResult({
            status: 'success',
            message: 'Payment received! Your order is now with the kitchen.',
          });
        } else {
          setResult({
            status: 'error',
            message:
              'We could not confirm your payment yet. If you were charged, your order will update shortly.',
          });
        }
      })
      .catch((err) => setResult({ status: 'error', message: err.message }));
  }, [reference]);

  return (
    <div className="mx-auto max-w-lg rounded-2xl bg-white p-6 shadow">
      <h1 className="mb-4 text-2xl font-bold text-gray-900">Payment status</h1>
      {result.status === 'checking' ? (
        <p className="text-gray-600">{result.message}</p>
      ) : (
        <Alert type={result.status === 'success' ? 'success' : 'error'}>{result.message}</Alert>
      )}
      <Link to="/" className="text-sm font-medium text-orange-600 hover:underline">
        Back to your dashboard
      </Link>
    </div>
  );
}
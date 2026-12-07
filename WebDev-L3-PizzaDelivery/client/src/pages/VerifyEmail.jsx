import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { AuthCard, Alert } from '../components/ui.jsx';

export default function VerifyEmail() {
  const { token } = useParams();
  const started = useRef(false);
  const [message, setMessage] = useState('Verifying your email...');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    api('/auth/verify-email', { method: 'POST', body: { token }, auth: false })
      .then((data) => setMessage(data.message))
      .catch((err) => {
        setMessage(err.message);
        setFailed(true);
      });
  }, [token]);

  return (
    <AuthCard title="Email verification">
      <Alert type={failed ? 'error' : 'success'}>{message}</Alert>
      <Link to="/login" className="text-sm font-medium text-orange-600 hover:underline">
        Go to login
      </Link>
    </AuthCard>
  );
}
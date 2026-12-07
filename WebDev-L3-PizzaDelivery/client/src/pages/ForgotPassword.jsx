import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { AuthCard, Field, Alert, SubmitButton } from '../components/ui.jsx';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const data = await api('/auth/forgot-password', {
        method: 'POST',
        body: { email },
        auth: false,
      });
      setSuccess(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Forgot your password?">
      <Alert>{error}</Alert>
      <Alert type="success">{success}</Alert>
      <form onSubmit={handleSubmit}>
        <Field label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <SubmitButton loading={loading}>Send reset link</SubmitButton>
      </form>
      <Link to="/login" className="mt-4 inline-block text-sm text-orange-600 hover:underline">
        Back to login
      </Link>
    </AuthCard>
  );
}
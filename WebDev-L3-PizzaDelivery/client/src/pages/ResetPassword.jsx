import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { AuthCard, Field, Alert, SubmitButton } from '../components/ui.jsx';

export default function ResetPassword() {
  const { token } = useParams();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api('/auth/reset-password', {
        method: 'POST',
        body: { token, password },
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
    <AuthCard title="Choose a new password">
      <Alert>{error}</Alert>
      <Alert type="success">{success}</Alert>
      {!success && (
        <form onSubmit={handleSubmit}>
          <Field label="New password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <SubmitButton loading={loading}>Update password</SubmitButton>
        </form>
      )}
      <Link to="/login" className="mt-4 inline-block text-sm text-orange-600 hover:underline">
        Go to login
      </Link>
    </AuthCard>
  );
}
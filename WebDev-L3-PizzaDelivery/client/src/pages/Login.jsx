import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { AuthCard, Field, Alert, SubmitButton } from '../components/ui.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [needsVerification, setNeedsVerification] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (event) =>
    setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setInfo('');
    setNeedsVerification(false);
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.message);
      setNeedsVerification(err.status === 403);
    } finally {
      setLoading(false);
    }
  };

  const resendEmail = async () => {
    try {
      const data = await api('/auth/resend-verification', {
        method: 'POST',
        body: { email: form.email },
        auth: false,
      });
      setInfo(data.message);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AuthCard title="Welcome back">
      <Alert>{error}</Alert>
      <Alert type="success">{info}</Alert>
      <form onSubmit={handleSubmit}>
        <Field label="Email" name="email" type="email" value={form.email} onChange={handleChange} required />
        <Field label="Password" name="password" type="password" value={form.password} onChange={handleChange} required />
        <SubmitButton loading={loading}>Log in</SubmitButton>
      </form>
      {needsVerification && (
        <button onClick={resendEmail} className="mt-3 text-sm font-medium text-orange-600 hover:underline">
          Resend verification email
        </button>
      )}
      <div className="mt-4 flex justify-between text-sm text-gray-600">
        <Link to="/forgot-password" className="text-orange-600 hover:underline">Forgot password?</Link>
        <Link to="/register" className="text-orange-600 hover:underline">Create account</Link>
      </div>
    </AuthCard>
  );
}
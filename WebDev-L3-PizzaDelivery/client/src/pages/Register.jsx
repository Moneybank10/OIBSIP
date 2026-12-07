import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { AuthCard, Field, Alert, SubmitButton } from '../components/ui.jsx';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (event) =>
    setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const data = await api('/auth/register', { method: 'POST', body: form, auth: false });
      setSuccess(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Create your account">
      <Alert>{error}</Alert>
      <Alert type="success">{success}</Alert>
      <form onSubmit={handleSubmit}>
        <Field label="Name" name="name" value={form.name} onChange={handleChange} required />
        <Field label="Email" name="email" type="email" value={form.email} onChange={handleChange} required />
        <Field label="Password" name="password" type="password" value={form.password} onChange={handleChange} required />
        <p className="mb-4 text-xs text-gray-500">At least 8 characters, including a number.</p>
        <SubmitButton loading={loading}>Register</SubmitButton>
      </form>
      <p className="mt-4 text-sm text-gray-600">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-orange-600 hover:underline">Log in</Link>
      </p>
    </AuthCard>
  );
}
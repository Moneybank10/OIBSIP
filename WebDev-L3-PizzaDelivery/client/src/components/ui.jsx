export function AuthCard({ title, children }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-orange-50 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="mb-6 text-2xl font-bold text-gray-900">{title}</h1>
        {children}
      </div>
    </div>
  );
}

export function Field({ label, ...props }) {
  return (
    <label className="mb-4 block">
      <span className="mb-1 block text-sm font-medium text-gray-700">{label}</span>
      <input
        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
        {...props}
      />
    </label>
  );
}

export function Alert({ type = 'error', children }) {
  if (!children) return null;
  const styles = type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700';
  return <p className={`mb-4 rounded-lg px-3 py-2 text-sm ${styles}`}>{children}</p>;
}

export function SubmitButton({ loading, children }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="w-full rounded-lg bg-orange-600 px-4 py-2 font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
    >
      {loading ? 'Please wait...' : children}
    </button>
  );
}
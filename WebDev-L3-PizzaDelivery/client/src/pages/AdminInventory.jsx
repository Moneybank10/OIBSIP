import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { formatNaira } from '../format.js';
import { Alert } from '../components/ui.jsx';

const isWholeNumber = (value) => value !== '' && Number.isInteger(Number(value)) && Number(value) >= 0;

function InventoryRow({ item, onSaved }) {
  const [stock, setStock] = useState(String(item.stock));
  const [threshold, setThreshold] = useState(String(item.lowStockThreshold));
  const [isActive, setIsActive] = useState(item.isActive);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const valid = isWholeNumber(stock) && isWholeNumber(threshold);
  const changed =
    Number(stock) !== item.stock ||
    Number(threshold) !== item.lowStockThreshold ||
    isActive !== item.isActive;
  const isLow = item.stock < item.lowStockThreshold;

  const save = async () => {
    setSaving(true);
    setMessage('');
    try {
      const data = await api(`/admin/ingredients/${item._id}`, {
        method: 'PATCH',
        body: { stock: Number(stock), lowStockThreshold: Number(threshold), isActive },
      });
      onSaved(data.ingredient);
      setMessage('Saved');
    } catch (err) {
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  };

  const inputClass = 'w-20 rounded-lg border border-gray-300 px-2 py-1 text-sm';

  return (
        <tr className={`border-t ${isLow ? 'bg-red-100' : ''}`}>
      <td className={`px-3 py-2 ${isLow ? 'border-l-4 border-red-600' : ''}`}>
        <span className="font-medium text-gray-900">{item.name}</span>
        {isLow && (
          <span className="ml-2 rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white">
            LOW
          </span>
        )}
        <span className="block text-xs capitalize text-gray-500">{item.category}</span>
      </td>
      <td className="px-3 py-2 text-sm text-gray-700">{formatNaira(item.priceKobo)}</td>
      <td className="px-3 py-2">
                <input
          type="number"
          min="0"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          className={`${inputClass} ${isLow ? 'border-red-600 font-bold text-red-700' : ''}`}
        />
      </td>
      <td className="px-3 py-2">
        <input type="number" min="0" value={threshold} onChange={(e) => setThreshold(e.target.value)} className={inputClass} />
      </td>
      <td className="px-3 py-2">
        <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
      </td>
      <td className="px-3 py-2">
        <button
          onClick={save}
          disabled={!changed || !valid || saving}
          className="rounded-lg bg-orange-600 px-3 py-1 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-40"
        >
          {saving ? '...' : 'Save'}
        </button>
        {message && <span className="ml-2 text-xs text-gray-500">{message}</span>}
      </td>
    </tr>
  );
}

export default function AdminInventory() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const data = await api('/admin/ingredients');
      setItems(data.ingredients);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSaved = (updated) =>
    setItems((current) => current.map((item) => (item._id === updated._id ? updated : item)));

  const lowCount = items.filter((item) => item.isActive && item.stock < item.lowStockThreshold).length;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
        <button
          onClick={load}
          className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100"
        >
          Refresh
        </button>
      </div>

      <Alert>{error}</Alert>
            {lowCount > 0 && (
        <p className="mb-4 rounded-lg bg-red-600 px-4 py-3 text-sm font-semibold text-white">
          ⚠ {lowCount} item(s) are below their low-stock threshold.
        </p>
      )}

      {loading ? (
        <p className="text-gray-500">Loading inventory...</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow">
          <table className="w-full text-left">
            <thead className="text-xs uppercase text-gray-500">
              <tr>
                <th className="px-3 py-3">Item</th>
                <th className="px-3 py-3">Price</th>
                <th className="px-3 py-3">Stock</th>
                <th className="px-3 py-3">Alert below</th>
                <th className="px-3 py-3">Active</th>
                <th className="px-3 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <InventoryRow
                  key={`${item._id}:${item.stock}:${item.lowStockThreshold}:${item.isActive}`}
                  item={item}
                  onSaved={handleSaved}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
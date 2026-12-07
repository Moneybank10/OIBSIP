import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { formatNaira } from '../format.js';
import { Alert } from '../components/ui.jsx';

const STEPS = [
  { key: 'base', title: 'Choose your base', category: 'base', multiple: false },
  { key: 'sauce', title: 'Choose your sauce', category: 'sauce', multiple: false },
  { key: 'cheese', title: 'Choose your cheese', category: 'cheese', multiple: false },
  { key: 'vegetables', title: 'Pick your vegetables', category: 'vegetable', multiple: true },
];

const QUANTITIES = Array.from({ length: 10 }, (_, index) => index + 1);

export default function BuildPizza() {
  const navigate = useNavigate();
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stepIndex, setStepIndex] = useState(0);
  const [choice, setChoice] = useState({ base: null, sauce: null, cheese: null, vegetables: [] });
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/menu/ingredients', { auth: false })
      .then((data) => setIngredients(data.ingredients))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const current = STEPS[stepIndex];
  const isLastStep = stepIndex === STEPS.length - 1;
  const options = ingredients.filter((item) => item.category === current.category);

  const byId = Object.fromEntries(ingredients.map((item) => [item.id, item]));
  const chosenIds = [choice.base, choice.sauce, choice.cheese, ...choice.vegetables].filter(Boolean);
  const estimate = chosenIds.reduce((total, id) => total + (byId[id]?.priceKobo ?? 0), 0);

  const isSelected = (item) =>
    current.multiple ? choice.vegetables.includes(item.id) : choice[current.key] === item.id;

  const canContinue = current.multiple || Boolean(choice[current.key]);

  const toggle = (item) => {
    if (current.multiple) {
      const exists = choice.vegetables.includes(item.id);
      setChoice({
        ...choice,
        vegetables: exists
          ? choice.vegetables.filter((id) => id !== item.id)
          : [...choice.vegetables, item.id],
      });
    } else {
      setChoice({ ...choice, [current.key]: item.id });
    }
  };

  const submit = async () => {
    setError('');
    setSubmitting(true);
    try {
      const data = await api('/orders', { method: 'POST', body: { ...choice, quantity } });
      navigate(`/orders/${data.order.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p className="text-gray-500">Loading ingredients...</p>;

  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-sm text-gray-500">
        Step {stepIndex + 1} of {STEPS.length}
      </p>
      <h1 className="mb-4 text-2xl font-bold text-gray-900">{current.title}</h1>
      {current.multiple && <p className="mb-3 text-sm text-gray-600">Choose as many as you like.</p>}
      <Alert>{error}</Alert>

      <div className="grid gap-3 sm:grid-cols-2">
        {options.map((item) => (
          <button
            key={item.id}
            disabled={!item.inStock}
            onClick={() => toggle(item)}
            className={`rounded-xl border-2 bg-white p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-50 ${
              isSelected(item) ? 'border-orange-600 ring-1 ring-orange-600' : 'border-gray-200 hover:border-orange-300'
            }`}
          >
            <span className="block font-medium text-gray-900">{item.name}</span>
            <span className="text-sm text-gray-600">
              {item.inStock ? formatNaira(item.priceKobo) : 'Out of stock'}
            </span>
          </button>
        ))}
      </div>

      {isLastStep && (
        <label className="mt-6 flex items-center gap-3 text-sm text-gray-700">
          Quantity
          <select
            value={quantity}
            onChange={(event) => setQuantity(Number(event.target.value))}
            className="rounded-lg border border-gray-300 px-2 py-2"
          >
            {QUANTITIES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
      )}

      <div className="mt-6 flex items-center justify-between">
        <p className="text-gray-700">
          Estimated price: <span className="font-bold text-orange-600">{formatNaira(estimate)}</span>
        </p>
        <div className="flex gap-2">
          <button
            disabled={stepIndex === 0}
            onClick={() => setStepIndex(stepIndex - 1)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-700 disabled:opacity-40"
          >
            Back
          </button>
          {isLastStep ? (
            <button
              disabled={!canContinue || submitting}
              onClick={submit}
              className="rounded-lg bg-orange-600 px-4 py-2 font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
            >
              {submitting ? 'Please wait...' : 'Review order'}
            </button>
          ) : (
            <button
              disabled={!canContinue}
              onClick={() => setStepIndex(stepIndex + 1)}
              className="rounded-lg bg-orange-600 px-4 py-2 font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
            >
              Next
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
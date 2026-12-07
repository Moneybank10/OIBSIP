import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { formatNaira } from '../format.js';
import { Alert } from '../components/ui.jsx';
import OrdersList from '../components/OrdersList.jsx';

const QUANTITIES = Array.from({ length: 10 }, (_, index) => index + 1);

function PizzaCard({ pizza, onOrder, busy }) {
  const [quantity, setQuantity] = useState(1);

  return (
    <div className="flex flex-col rounded-2xl bg-white p-5 shadow">
      <h3 className="text-lg font-semibold text-gray-900">{pizza.name}</h3>
      <p className="mt-1 text-sm text-gray-600">{pizza.description}</p>
      <p className="mt-3 text-xs text-gray-500">
        {pizza.base}, {pizza.sauce}, {pizza.cheese}
        {pizza.vegetables.length > 0 && `, ${pizza.vegetables.join(', ')}`}
      </p>
      <p className="mt-3 text-xl font-bold text-orange-600">{formatNaira(pizza.priceKobo)}</p>

      <div className="mt-auto flex items-center gap-2 pt-4">
        <select
          value={quantity}
          onChange={(event) => setQuantity(Number(event.target.value))}
          className="rounded-lg border border-gray-300 px-2 py-2 text-sm"
        >
          {QUANTITIES.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
        <button
          disabled={!pizza.available || busy}
          onClick={() => onOrder(pizza.id, quantity)}
          className="flex-1 rounded-lg bg-orange-600 px-4 py-2 font-semibold text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          {pizza.available ? 'Order' : 'Sold out'}
        </button>
      </div>
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const [pizzas, setPizzas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/menu/pizzas', { auth: false })
      .then((data) => setPizzas(data.pizzas))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const orderPizza = async (pizzaId, quantity) => {
    setError('');
    setBusy(true);
    try {
      const data = await api('/orders', { method: 'POST', body: { pizzaId, quantity } });
      navigate(`/orders/${data.order.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-gray-900">Our pizzas</h1>
      <Alert>{error}</Alert>
      {loading ? (
        <p className="text-gray-500">Loading the menu...</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pizzas.map((pizza) => (
            <PizzaCard key={pizza.id} pizza={pizza} onOrder={orderPizza} busy={busy} />
          ))}
        </div>
      )}

      <h2 className="mb-4 mt-10 text-2xl font-bold text-gray-900">Your orders</h2>
      <OrdersList />
    </div>
  );
}
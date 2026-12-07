import { useCallback, useEffect, useState } from 'react';
import { createOrder, getHealth, getOrder, listOrders } from './api.js';

const currency = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

const STATUS_LABELS = {
  CREATED: 'Creado',
  CONFIRMED: 'Confirmado',
  CANCELLED: 'Cancelado'
};

function formatTotal(value) {
  return currency.format(Number(value));
}

function StatusBadge({ status }) {
  const known = Object.prototype.hasOwnProperty.call(STATUS_LABELS, status);
  const className = known ? `badge badge-${status.toLowerCase()}` : 'badge';
  return <span className={className}>{known ? STATUS_LABELS[status] : status}</span>;
}

function HealthIndicator() {
  const [online, setOnline] = useState(null);

  useEffect(() => {
    let active = true;

    async function check() {
      try {
        const data = await getHealth();
        if (active) setOnline(data && data.status === 'UP');
      } catch {
        if (active) setOnline(false);
      }
    }

    check();
    const timer = setInterval(check, 10000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  let text = 'Verificando API…';
  let className = 'health health-pending';
  if (online === true) {
    text = 'API en línea';
    className = 'health health-up';
  } else if (online === false) {
    text = 'API sin conexión';
    className = 'health health-down';
  }

  return (
    <p className={className} role="status" aria-live="polite">
      <span className="health-dot" aria-hidden="true"></span>
      {text}
    </p>
  );
}

function NewOrderForm({ onCreated }) {
  const [customerId, setCustomerId] = useState('');
  const [total, setTotal] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [serverError, setServerError] = useState('');

  function validate() {
    const found = {};
    if (customerId.trim() === '') {
      found.customerId = 'El cliente es obligatorio.';
    }
    const value = total.trim();
    if (value === '') {
      found.total = 'El total es obligatorio.';
    } else if (!/^\d+(\.\d{1,2})?$/.test(value)) {
      found.total = 'Escribe un número con máximo dos decimales.';
    } else if (Number(value) <= 0) {
      found.total = 'El total debe ser mayor que 0.';
    }
    return found;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSuccess('');
    setServerError('');
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      const order = await createOrder({
        customerId: customerId.trim(),
        total: Number(Number(total).toFixed(2))
      });
      setSuccess(`Pedido ${order.id} creado correctamente.`);
      setCustomerId('');
      setTotal('');
      onCreated();
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card" aria-labelledby="new-order-title">
      <h2 id="new-order-title">Nuevo pedido</h2>
      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="customerId">Cliente (customerId)</label>
          <input
            id="customerId"
            type="text"
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            placeholder="team-demo"
            required
            aria-invalid={errors.customerId ? 'true' : 'false'}
            aria-describedby={errors.customerId ? 'customerId-error' : undefined}
          />
          {errors.customerId && (
            <p id="customerId-error" className="field-error">{errors.customerId}</p>
          )}
        </div>
        <div className="field">
          <label htmlFor="total">Total (MXN)</label>
          <input
            id="total"
            type="number"
            inputMode="decimal"
            min="0.01"
            step="0.01"
            value={total}
            onChange={(e) => setTotal(e.target.value)}
            placeholder="150.00"
            required
            aria-invalid={errors.total ? 'true' : 'false'}
            aria-describedby={errors.total ? 'total-error' : undefined}
          />
          {errors.total && (
            <p id="total-error" className="field-error">{errors.total}</p>
          )}
        </div>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Enviando…' : 'Crear pedido'}
        </button>
      </form>
      <div aria-live="polite">
        {success && <p className="alert alert-success">{success}</p>}
        {serverError && <p className="alert alert-error">{serverError}</p>}
      </div>
    </section>
  );
}

function OrdersTable({ orders, loading, error, onRefresh }) {
  return (
    <section className="card" aria-labelledby="orders-title">
      <div className="card-header">
        <h2 id="orders-title">Pedidos</h2>
        <button type="button" className="btn" onClick={onRefresh} disabled={loading}>
          {loading ? 'Cargando…' : 'Actualizar'}
        </button>
      </div>
      <div aria-live="polite">
        {error && <p className="alert alert-error">No se pudieron cargar los pedidos: {error}</p>}
        {loading && orders.length === 0 && <p className="muted">Cargando pedidos…</p>}
        {!loading && !error && orders.length === 0 && (
          <p className="muted">Todavía no hay pedidos.</p>
        )}
      </div>
      {orders.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">ID</th>
                <th scope="col">Cliente</th>
                <th scope="col" className="num">Total</th>
                <th scope="col">Estado</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td data-label="ID">{order.id}</td>
                  <td data-label="Cliente">{order.customerId}</td>
                  <td data-label="Total" className="num">{formatTotal(order.total)}</td>
                  <td data-label="Estado"><StatusBadge status={order.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function SearchOrder() {
  const [id, setId] = useState('');
  const [searching, setSearching] = useState(false);
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setResult(null);
    setMessage('');
    setIsError(false);
    const value = id.trim();
    if (!/^\d+$/.test(value)) {
      setMessage('Escribe un id numérico.');
      setIsError(true);
      return;
    }
    setSearching(true);
    try {
      const order = await getOrder(value);
      if (order) {
        setResult(order);
      } else {
        setMessage(`No existe el pedido ${value}`);
      }
    } catch (error) {
      setMessage(error.message);
      setIsError(true);
    } finally {
      setSearching(false);
    }
  }

  return (
    <section className="card" aria-labelledby="search-title">
      <h2 id="search-title">Buscar por id</h2>
      <form className="search-form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="search-id">Id del pedido</label>
          <input
            id="search-id"
            type="number"
            inputMode="numeric"
            min="1"
            step="1"
            value={id}
            onChange={(e) => setId(e.target.value)}
            placeholder="1001"
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={searching}>
          {searching ? 'Buscando…' : 'Buscar'}
        </button>
      </form>
      <div aria-live="polite">
        {message && (
          <p className={isError ? 'alert alert-error' : 'alert alert-info'}>{message}</p>
        )}
        {result && (
          <dl className="order-detail">
            <div><dt>ID</dt><dd>{result.id}</dd></div>
            <div><dt>Cliente</dt><dd>{result.customerId}</dd></div>
            <div><dt>Total</dt><dd>{formatTotal(result.total)}</dd></div>
            <div><dt>Estado</dt><dd><StatusBadge status={result.status} /></dd></div>
          </dl>
        )}
      </div>
    </section>
  );
}

export default function App() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await listOrders();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  return (
    <>
      <header className="app-header">
        <div className="container header-inner">
          <h1>OrderFlow · Equipo Rojo</h1>
          <HealthIndicator />
        </div>
      </header>
      <main className="container">
        <div className="grid">
          <NewOrderForm onCreated={loadOrders} />
          <SearchOrder />
        </div>
        <OrdersTable orders={orders} loading={loading} error={error} onRefresh={loadOrders} />
        <p className="notice">
          Los pedidos viven en memoria: se pierden al reiniciar orders-api y, en Kubernetes, cada réplica tiene su propia lista.
        </p>
      </main>
    </>
  );
}

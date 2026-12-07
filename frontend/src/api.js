// Todas las llamadas usan rutas relativas: en desarrollo las atiende el proxy
// de Vite y en Docker el proxy de nginx, así el navegador nunca hace CORS.

async function request(path, options = {}) {
  const response = await fetch(path, options);
  if (!response.ok) {
    const text = (await response.text()).trim();
    const error = new Error(text || `Error HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  if (response.status === 204) {
    return null;
  }
  return response.json();
}

export async function getHealth() {
  return request('/actuator/health');
}

export async function listOrders() {
  return request('/api/orders');
}

// Devuelve el pedido, o null si el backend responde 404.
export async function getOrder(id) {
  try {
    return await request(`/api/orders/${encodeURIComponent(id)}`);
  } catch (error) {
    if (error.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function createOrder({ customerId, total }) {
  return request('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ customerId, total })
  });
}

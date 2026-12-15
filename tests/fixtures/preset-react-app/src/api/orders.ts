export interface Order {
  id: string;
  status: 'open' | 'closed';
}

export async function getOrders(status: Order['status']): Promise<Order[]> {
  const response = await fetch(`/api/orders?status=${status}`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  // El contrato garantiza la forma: un cast con su motivo.
  return (await response.json()) as Order[];
}

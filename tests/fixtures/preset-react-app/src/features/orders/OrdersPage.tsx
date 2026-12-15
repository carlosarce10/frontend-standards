import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Button } from '@/ui/Button';
import { ordersQuery } from './ordersQuery';

// Una constante primitiva puede vivir junto al componente.
export const PAGE_SIZE = 20;

export function OrdersPage() {
  const [status, setStatus] = useState<'open' | 'closed'>('open');
  const orders = useQuery(ordersQuery(status));
  return (
    <section className="o-stack">
      <Button onClick={() => setStatus(status === 'open' ? 'closed' : 'open')}>
        Cambiar
      </Button>
      <ul>
        {orders.data?.map((order) => (
          <li key={order.id}>{order.id}</li>
        ))}
      </ul>
    </section>
  );
}

import './main.scss';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { OrdersPage } from '@/features/orders/OrdersPage';

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <OrdersPage />
    </StrictMode>,
  );
}

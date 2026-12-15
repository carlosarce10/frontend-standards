import { queryOptions } from '@tanstack/react-query';
import { getOrders, type Order } from '@/api/orders';

export const ordersQuery = (status: Order['status']) =>
  queryOptions({
    queryKey: ['orders', 'list', status],
    queryFn: () => getOrders(status),
  });

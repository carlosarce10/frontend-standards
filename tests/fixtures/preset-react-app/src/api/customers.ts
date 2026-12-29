import { getOrders } from '@/api/orders';
import { label } from '@/lib/status';

export const used = [getOrders, label];

// Una consola en el código de la app.
import type { Order } from '../types';

export function logOrder(order: Order): void {
  console.log(order.id);
}

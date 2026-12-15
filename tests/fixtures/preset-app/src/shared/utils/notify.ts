// Fuera de los módulos, un `../` no sale de ninguno: la regla de relativos no lo ve.
import { useNotification } from '../composables/useNotification';

export function notifyTotal(total: number): void {
  void useNotification().success(`Total: ${total}`);
}

// Correcto: usa el cliente del proyecto, importa sólo el tipo de axios, y de
// otros módulos sólo la plataforma (auth).
import type { AxiosResponse } from 'axios';
import { http } from '@/plugins/http';
import type { Order } from '@/modules/orders/types';
import { isLoggedIn } from '@/modules/auth/session';

export async function listOrders(): Promise<Order[]> {
  if (!isLoggedIn()) return [];
  const response: AxiosResponse<Order[]> = await http.get('/orders');
  return response.data;
}

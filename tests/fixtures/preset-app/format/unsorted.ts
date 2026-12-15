// Imports en desorden para el preset de Prettier; fuera de src, el linter no lo ve.
import { formatMoney } from '@/shared/money';
import { parseOrder } from './parse';
import { useQuery } from '@tanstack/vue-query';
import { readFile } from 'node:fs/promises';
import type { Order } from '../types';

export async function load(file: string): Promise<Order> {
  useQuery;
  return parseOrder(await readFile(file, 'utf8'), formatMoney(1));
}

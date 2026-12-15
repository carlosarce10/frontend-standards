import type { Status } from './status';

export function parse(raw: any): string {
  return String(raw);
}

export function short(status: Status): string {
  switch (status) {
    case 'open':
      return 'A';
    case 'closed':
      return 'C';
  }
  return '?';
}

export async function save(): Promise<void> {}

export function maybeSave(): void {
  if (save()) return;
}

export function load(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`JSON inválido: ${String(error)}`);
  }
}

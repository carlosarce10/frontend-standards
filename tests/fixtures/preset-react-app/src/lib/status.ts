export type Status = 'open' | 'closed' | 'archived';

export function label(status: Status): string {
  switch (status) {
    case 'open':
      return 'Abierto';
    case 'closed':
      return 'Cerrado';
    default:
      return 'Otro';
  }
}

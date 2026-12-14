// El envoltorio de sweetalert2: el único sitio que puede importarlo.
import Swal from 'sweetalert2';

export function useNotification() {
  return { success: (title: string) => Swal.fire({ title, icon: 'success' }) };
}

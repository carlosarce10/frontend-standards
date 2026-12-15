import { useEffect } from 'react';

// El efecto devuelve su limpieza sólo en un camino: consistent-return va apagada.
export function useOutsideClick(active: boolean, onOutside: () => void) {
  useEffect(() => {
    if (!active) return;
    document.addEventListener('click', onOutside);
    return () => document.removeEventListener('click', onOutside);
  }, [active, onOutside]);
}

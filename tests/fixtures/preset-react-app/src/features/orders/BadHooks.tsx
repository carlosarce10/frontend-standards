import { useEffect, useState } from 'react';

export function BadHooks({
  open,
  items,
  query,
}: {
  open: boolean;
  items: string[];
  query: string;
}) {
  if (open) {
    useState(0);
  }
  // Estado derivado: se calcula al renderizar, no en un efecto.
  const [count, setCount] = useState(0);
  useEffect(() => {
    setCount(items.length);
  }, [items]);
  // Le falta `query` en las dependencias.
  useEffect(() => {
    document.title = query;
  }, []);
  return <p>{count}</p>;
}

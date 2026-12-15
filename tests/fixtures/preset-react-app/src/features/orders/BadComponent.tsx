// Cada línea marcada rompe una regla del preset.
import { forwardRef } from 'react';

export const Field = forwardRef<HTMLInputElement>(function Field(_props, ref) {
  return <input ref={ref} />;
});

export function BadComponent({
  items,
  html,
}: {
  items: string[];
  html: string;
}) {
  const seed = Math.random();
  function Row() {
    return <span />;
  }
  console.log(seed);
  return (
    <div style={{ color: 'red' }} dangerouslySetInnerHTML={{ __html: html }}>
      {items.map((item, index) => (
        <span key={index}>{item}</span>
      ))}
      <Row />
      <img src="/logo.png" />
    </div>
  );
}

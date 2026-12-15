// `role="status"` en un span es correcto: prefer-tag-over-role va apagada.
export function Spinner({ label }: { label: string }) {
  return <span className="c-spinner" role="status" aria-label={label} />;
}

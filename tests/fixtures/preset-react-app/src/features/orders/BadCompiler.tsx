// React Compiler no compila un componente con `eval` (E-42). Va aparte: las
// reglas del compilador comparten una pasada por archivo.
export function RunCode({ code }: { code: string }) {
  eval(code);
  return <div />;
}

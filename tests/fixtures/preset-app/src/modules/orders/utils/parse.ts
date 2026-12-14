export function parse(value: any): string {
  try {
    return JSON.parse(value);
  } catch (error) {
    throw new Error('No se pudo leer');
  }
}

const PATRON_HEX = /^#[0-9a-fA-F]{6}$/;

function linealizarCanal(valor: number): number {
  const c = valor / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function luminancia(hex: string): number {
  if (typeof hex !== "string" || !PATRON_HEX.test(hex)) {
    throw new Error(
      `Color hexadecimal inválido: "${hex}". Usa el formato #rrggbb.`
    );
  }

  const r = linealizarCanal(parseInt(hex.slice(1, 3), 16));
  const g = linealizarCanal(parseInt(hex.slice(3, 5), 16));
  const b = linealizarCanal(parseInt(hex.slice(5, 7), 16));

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contraste(a: string, b: string): number {
  const la = luminancia(a);
  const lb = luminancia(b);
  const mayor = Math.max(la, lb);
  const menor = Math.min(la, lb);
  const razon = (mayor + 0.05) / (menor + 0.05);
  return Math.round(razon * 100) / 100;
}

export function cumpleAA(
  texto: string,
  fondo: string,
  grande = false
): boolean {
  const minimo = grande ? 3 : 4.5;
  return contraste(texto, fondo) >= minimo;
}

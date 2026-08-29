/**
 * Deterministische Balken aus einer Nummer – rein dekorativ,
 * kein maschinenlesbarer EAN/Code-128-Standard.
 * Gleiche Eingabe -> immer gleiches Muster.
 */
export function buildBars(value, targetWidth = 190) {
  const digits = String(value || "0").replace(/\D/g, "") || "0";
  let seed = 0;
  for (const ch of digits) seed = (seed * 31 + ch.charCodeAt(0)) % 9973;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };

  const bars = [];
  let x = 0;
  while (x < targetWidth) {
    const w = [1.5, 2.5, 4, 5.5][Math.floor(rand() * 4)];
    if (rand() < 0.62) bars.push({ x, w });
    x += w + [1, 2, 3][Math.floor(rand() * 3)];
  }

  const usedWidth = bars.length
    ? Math.max(...bars.map((b) => b.x + b.w))
    : targetWidth;

  return { bars, usedWidth };
}

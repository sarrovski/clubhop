import { seededBits } from "@/lib/code";

const SIZE = 25;

function inFinder(x: number, y: number): boolean {
  const corners = [
    [0, 0],
    [SIZE - 7, 0],
    [0, SIZE - 7],
  ];
  return corners.some(([cx, cy]) => x >= cx && x < cx + 7 && y >= cy && y < cy + 7);
}

function finderCell(x: number, y: number): boolean {
  const lx = x % (SIZE - 7) === x ? x : x - (SIZE - 7);
  const ly = y % (SIZE - 7) === y ? y : y - (SIZE - 7);
  const ring = lx === 0 || lx === 6 || ly === 0 || ly === 6;
  const core = lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4;
  return ring || core;
}

/** Decorative QR-style pattern. Not a scannable code: the prototype has no backend. */
export function QrPlaceholder({ seed }: { seed: string }) {
  const bits = seededBits(seed, SIZE * SIZE);
  const cells: React.ReactNode[] = [];
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const on = inFinder(x, y) ? finderCell(x, y) : (x === 7 && y < 8) || (y === 7 && x < 8) ? false : bits[y * SIZE + x];
      if (on) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} />);
    }
  }
  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label="QR code placeholder" className="block h-auto w-full fill-ink">
      {cells}
    </svg>
  );
}

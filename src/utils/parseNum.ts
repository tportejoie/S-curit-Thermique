export function parseNum(val: string): number | null {
  if (val === '') return null;
  const n = parseFloat(val);
  return isNaN(n) ? null : n;
}

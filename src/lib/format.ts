import { pluralUnit } from "@/data/ingredients";

export function roundAmount(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  if (amount >= 50) return Math.round(amount);
  if (amount >= 10) return Math.round(amount * 2) / 2;
  return Math.round(amount * 4) / 4;
}

const FRACTIONS: Record<string, string> = {
  "0.25": "¼",
  "0.5": "½",
  "0.75": "¾",
};

export function formatNumber(amount: number): string {
  const safe = roundAmount(amount);
  const whole = Math.floor(safe + 1e-9);
  const fraction = Math.round((safe - whole) * 4) / 4;
  if (fraction === 0) return String(whole);
  const glyph = FRACTIONS[String(fraction)];
  if (!glyph) {
    const text = String(Math.round(safe * 100) / 100);
    return text;
  }
  if (whole === 0) return glyph;
  return `${whole}${glyph}`;
}

export function formatAmount(amount: number, unit: string): string {
  const rounded = roundAmount(amount);
  const word = pluralUnit(unit, rounded);
  const number = formatNumber(rounded);
  if (unit === "g" || unit === "ml") return `${number}${word}`;
  return `${number} ${word}`;
}

/** Pence under £1, pounds from £1 upwards. */
export function formatMoney(amount: number): string {
  const pence = Math.max(0, Math.round(amount * 100));
  if (pence < 100) return `${pence}p`;
  return `£${(pence / 100).toFixed(2)}`;
}

export function countLabel(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function formatMinutes(total: number): string {
  if (total <= 0) return "Ready when you are";
  if (total < 60) return `${total} min`;
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  if (mins === 0) return `${hours} hr`;
  return `${hours} hr ${mins} min`;
}

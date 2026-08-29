/**
 * Geldrechnen in ganzen Rappen/Cents, damit keine Float-Fehler entstehen.
 * Alle Funktionen sind pure und ohne React-Bezug -> leicht testbar.
 */

/** "12.90", "12,90", " 12.9 " -> 1290 (Cents). Ungültiges -> 0 */
export function toCents(value) {
  if (typeof value === "number") return Math.round(value * 100);
  const cleaned = String(value ?? "")
    .replace(/\s/g, "")
    .replace(",", ".")
    .replace(/[^0-9.-]/g, "");
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}

/** 1290 -> "12.90" */
export function fromCents(cents) {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(Math.round(cents));
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
}

/** Menge parsen: "2", "1,5" -> Zahl. Leer/ungültig -> 1 */
export function toQty(value) {
  const n = parseFloat(String(value ?? "").replace(",", "."));
  return Number.isFinite(n) && n !== 0 ? n : 1;
}

/**
 * Zusatzzeile auswerten. "-10%" wird prozentual auf die Basis gerechnet,
 * "4.90" ist ein absoluter Betrag.
 */
export function resolveExtra(rawValue, baseCents) {
  const raw = String(rawValue ?? "").trim();
  if (raw.endsWith("%")) {
    const pct = parseFloat(raw.slice(0, -1).replace(",", "."));
    if (!Number.isFinite(pct)) return 0;
    return Math.round((baseCents * pct) / 100);
  }
  return toCents(raw);
}

/**
 * Zentrale Summenberechnung. Ein einziger Ort für die Mathematik,
 * damit Bon, Rechnung und Editor garantiert dieselben Zahlen zeigen.
 *
 * taxMode:
 *   "none"  – keine Steuer ausweisen
 *   "net"   – Preise sind netto, Steuer wird aufgeschlagen
 *   "gross" – Preise sind brutto, Steuer wird nur herausgerechnet
 */
export function calcTotals({ items, extras, taxRate, taxMode, totalOverride }) {
  const lines = items.map((it) => {
    const qty = toQty(it.qty);
    const unit = toCents(it.price);
    return { ...it, qty, unit, lineTotal: Math.round(qty * unit) };
  });

  const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);

  const resolvedExtras = extras.map((ex) => ({
    ...ex,
    amount: resolveExtra(ex.value, subtotal),
  }));
  const extrasTotal = resolvedExtras.reduce((sum, e) => sum + e.amount, 0);

  const netBase = subtotal + extrasTotal;
  const rate = Math.max(0, parseFloat(String(taxRate ?? "0").replace(",", ".")) || 0);

  let taxAmount = 0;
  let total = netBase;
  let netOfTax = netBase;

  if (taxMode === "net" && rate > 0) {
    taxAmount = Math.round((netBase * rate) / 100);
    total = netBase + taxAmount;
    netOfTax = netBase;
  } else if (taxMode === "gross" && rate > 0) {
    // Steuer ist bereits enthalten -> herausrechnen
    netOfTax = Math.round((netBase * 100) / (100 + rate));
    taxAmount = netBase - netOfTax;
    total = netBase;
  }

  const override = String(totalOverride ?? "").trim();
  const displayTotal = override !== "" ? override : fromCents(total);

  return {
    lines,
    extras: resolvedExtras,
    subtotal,
    extrasTotal,
    netOfTax,
    taxAmount,
    rate,
    total,
    displayTotal,
    isOverridden: override !== "",
  };
}

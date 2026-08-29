let nextId = 100;
export const uid = () => String(nextId++);

/** Farb-/Schrift-Vorlagen. `font` sind die in PDF eingebauten Standardschriften. */
export const TEMPLATES = {
  classic: {
    label: "Klassisch",
    paper: "#FDFDFB",
    ink: "#111111",
    muted: "#444444",
    rule: "#111111",
    font: "Courier",
    accent: "#111111",
  },
  thermal: {
    label: "Thermodruck",
    paper: "#1C1E22",
    ink: "#EEF0F2",
    muted: "#C7CCD1",
    rule: "#6B7178",
    font: "Courier",
    accent: "#EEF0F2",
  },
  elegant: {
    label: "Elegant",
    paper: "#FBFAF7",
    ink: "#20242A",
    muted: "#5B6068",
    rule: "#D8D3C8",
    font: "Times-Roman",
    accent: "#20242A",
  },
  business: {
    label: "Business",
    paper: "#FFFFFF",
    ink: "#1A1F26",
    muted: "#6B7280",
    rule: "#D9DEE4",
    font: "Helvetica",
    accent: "#1F4E8C",
  },
};

export const TAX_MODES = [
  { key: "none", label: "Keine Steuer ausweisen" },
  { key: "net", label: "Preise netto – Steuer aufschlagen" },
  { key: "gross", label: "Preise brutto – Steuer enthalten" },
];

function today() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}`;
}

export function createInitialState() {
  return {
    layout: "thermal", // "thermal" | "invoice"
    template: "classic",

    seller: {
      name: "Musterladen GmbH",
      address: "Musterstrasse 1\n5400 Baden",
      taxId: "CHE-123.456.789 MWST",
      contact: "info@musterladen.ch · +41 56 000 00 00",
    },
    buyer: {
      name: "Kundenname",
      address: "Kundenstrasse 7\n8000 Zürich",
    },

    meta: {
      title: "Quittung",
      number: "2026-0001",
      date: today(),
      dueDate: "",
      info: "Bedient von: Mitarbeitername",
    },

    items: [
      { id: uid(), name: "Artikelbezeichnung 1", qty: "1", price: "12.90" },
      { id: uid(), name: "Artikelbezeichnung 2", qty: "2", price: "5.50" },
      { id: uid(), name: "Artikelbezeichnung 3", qty: "1", price: "8.00" },
    ],
    extras: [{ id: uid(), label: "Rabatt", value: "-10%" }],

    currency: "CHF",
    taxRate: "8.1",
    taxMode: "none",
    totalOverride: "",

    payment: "Bezahlt mit Karte",
    footer: "VIELEN DANK\nBIS BALD",
    notes: "Zahlbar innert 30 Tagen ohne Abzug.",

    barcode: "00012345",
    showBarcode: true,
  };
}

export const emptyItem = () => ({ id: uid(), name: "", qty: "1", price: "" });
export const emptyExtra = () => ({ id: uid(), label: "", value: "" });

import { useState } from "react";

/* ---------- Barcode: deterministische Balken aus der Nummer ---------- */
function Barcode({ value, color = "#111" }) {
  const digits = (value || "0").replace(/\D/g, "") || "0";
  const bars = [];
  let seed = 0;
  for (const ch of digits) seed = (seed * 31 + ch.charCodeAt(0)) % 9973;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  let x = 0;
  const target = 190;
  while (x < target) {
    const w = [1.5, 2.5, 4, 5.5][Math.floor(rand() * 4)];
    if (rand() < 0.62) bars.push({ x, w });
    x += w + [1, 2, 3][Math.floor(rand() * 3)];
  }
  // Tatsächlich belegte Breite ermitteln, damit die viewBox exakt passt
  // und die Balken dadurch im Container zentriert erscheinen (kein Leerraum rechts).
  const usedWidth = bars.length ? Math.max(...bars.map((b) => b.x + b.w)) : target;

  return (
    <svg viewBox={`0 0 ${usedWidth} 44`} style={{ width: 180, height: 44, display: "block", margin: "0 auto" }} aria-hidden="true">
      {bars.map((b, i) => (
        <rect key={i} x={b.x} y={0} width={b.w} height={44} fill={color} />
      ))}
    </svg>
  );
}

/* ---------- Hilfskomponenten für das Bearbeitungs-Panel ---------- */
const inputStyle = {
  width: "100%",
  padding: "7px 10px",
  border: "1px solid #cfd6dd",
  borderRadius: 6,
  fontSize: 14,
  fontFamily: "inherit",
  background: "#fff",
  boxSizing: "border-box",
};

function Field({ label, children }) {
  return (
    <label style={{ display: "block", marginBottom: 10 }}>
      <span style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#4a5560", marginBottom: 4, letterSpacing: "0.02em" }}>
        {label}
      </span>
      {children}
    </label>
  );
}

function Section({ title, children, action }) {
  return (
    <section style={{ background: "#fff", border: "1px solid #dde3e8", borderRadius: 10, padding: 16, marginBottom: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <h2 style={{ margin: 0, fontSize: 13, textTransform: "uppercase", letterSpacing: "0.08em", color: "#2b3540" }}>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

const smallBtn = {
  border: "1px solid #cfd6dd",
  background: "#f5f7f9",
  borderRadius: 6,
  padding: "5px 10px",
  fontSize: 13,
  cursor: "pointer",
  fontFamily: "inherit",
};

let nextId = 100;
const uid = () => nextId++;

/* ---------- Vorlagen ---------- */
const TEMPLATES = {
  classic: {
    label: "Klassisch (hell)",
    paper: "#fdfdfb",
    ink: "#111",
    muted: "#111",
    font: "'Courier New', Courier, monospace",
    titleWeight: 700,
    rule: "1.5px dashed #111",
    shadow: "0 10px 30px rgba(30,40,50,0.25)",
    jagged: true,
  },
  thermal: {
    label: "Thermodruck (dunkel)",
    paper: "#1c1e22",
    ink: "#eef0f2",
    muted: "#c7ccd1",
    font: "'Courier New', Courier, monospace",
    titleWeight: 700,
    rule: "1.5px dashed #6b7178",
    shadow: "0 10px 30px rgba(0,0,0,0.45)",
    jagged: true,
  },
  elegant: {
    label: "Eleganter Beleg",
    paper: "#fbfaf7",
    ink: "#20242a",
    muted: "#5b6068",
    font: "'Georgia', 'Times New Roman', serif",
    titleWeight: 400,
    rule: "1px solid #d8d3c8",
    shadow: "0 10px 30px rgba(30,40,50,0.18)",
    jagged: false,
  },
};

/* ---------- Haupt-App ---------- */
export default function ReceiptMaker() {
  const [templateKey, setTemplateKey] = useState("classic");
  const t = TEMPLATES[templateKey];

  const [store, setStore] = useState("Musterladen GmbH");
  const [subtitle, setSubtitle] = useState("Musterstrasse 1, 5400 Baden\nQuittung");
  const [dateLine, setDateLine] = useState("31.07.2026 14:32");
  const [infoLine, setInfoLine] = useState("Bedient von: Mitarbeitername");

  const [items, setItems] = useState([
    { id: uid(), name: "Artikelbezeichnung 1", price: "12.90" },
    { id: uid(), name: "Artikelbezeichnung 2", price: "5.50" },
    { id: uid(), name: "Artikelbezeichnung 3", price: "8.00" },
  ]);
  const [extras, setExtras] = useState([
    { id: uid(), label: "Rabatt", value: "-10%" },
    { id: uid(), label: "Versandkosten", value: "4.90" },
  ]);

  const [itemCurrency, setItemCurrency] = useState("CHF");
  const [syncTotalCurrency, setSyncTotalCurrency] = useState(true);
  const [totalCurrency, setTotalCurrency] = useState("CHF");
  const [totalOverride, setTotalOverride] = useState("");
  const [footer, setFooter] = useState("VIELEN DANK\nBIS BALD");
  const [barcode, setBarcode] = useState("00012345");
  const [showBarcode, setShowBarcode] = useState(true);

  const autoTotal = items.reduce((s, it) => s + (parseFloat(it.price) || 0), 0);
  const totalText = totalOverride.trim() !== "" ? totalOverride : autoTotal.toFixed(2);
  const effectiveTotalCurrency = syncTotalCurrency ? itemCurrency : totalCurrency;

  const updateItem = (id, key, val) =>
    setItems(items.map((it) => (it.id === id ? { ...it, [key]: val } : it)));
  const updateExtra = (id, key, val) =>
    setExtras(extras.map((ex) => (ex.id === id ? { ...ex, [key]: val } : ex)));

  return (
    <div style={{ minHeight: "100vh", background: "#e8ecef", fontFamily: "'Segoe UI', system-ui, sans-serif", color: "#22282e" }}>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-area { box-shadow: none !important; margin: 0 auto !important; }
          body { background: #fff !important; }
        }
        button:hover { filter: brightness(0.96); }
        input:focus, textarea:focus, select:focus { outline: 2px solid #3a7bd5; outline-offset: 1px; }

        .item-row { display: flex; gap: 8px; margin-bottom: 8px; align-items: center; }
        .item-row .name-input { flex: 3; }
        .item-row .price-input { flex: 1; text-align: right; }
        .template-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }

        @media (max-width: 480px) {
          .item-row { flex-wrap: wrap; }
          .item-row .name-input { flex: 1 1 100%; }
          .item-row .price-input { flex: 1 1 auto; text-align: left; }
          .item-row .remove-btn { flex: 0 0 auto; }
          .template-grid { grid-template-columns: 1fr; }
          .layout-shell { padding: 14px 10px !important; }
          .receipt-preview { width: 100% !important; max-width: 320px; }
        }
      `}</style>

      <div className="layout-shell" style={{ maxWidth: 1060, margin: "0 auto", padding: "24px 16px", display: "flex", gap: 24, flexWrap: "wrap", alignItems: "flex-start" }}>
        {/* ---------- Linke Seite: Editor ---------- */}
        <div className="no-print" style={{ flex: "1 1 420px", minWidth: 320 }}>
          <header style={{ marginBottom: 16 }}>
            <h1 style={{ margin: 0, fontSize: 22 }}>Quittungs-Generator</h1>
            <p style={{ margin: "4px 0 0", fontSize: 13.5, color: "#5a6672" }}>
              Links bearbeiten, rechts live sehen. Am Schluss «Als PDF drucken» – im Druckdialog «Als PDF speichern» wählen.
            </p>
          </header>

          <Section title="Vorlage">
            <div className="template-grid">
              {Object.entries(TEMPLATES).map(([key, tpl]) => (
                <button
                  key={key}
                  onClick={() => setTemplateKey(key)}
                  style={{
                    padding: "10px 8px",
                    borderRadius: 8,
                    border: key === templateKey ? "2px solid #2b3540" : "1px solid #cfd6dd",
                    background: tpl.paper,
                    color: tpl.ink,
                    fontFamily: tpl.font,
                    fontSize: 12.5,
                    cursor: "pointer",
                    textAlign: "center",
                  }}
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          </Section>

          <Section title="Kopf">
            <Field label="Name (gross)">
              <input style={inputStyle} value={store} onChange={(e) => setStore(e.target.value)} />
            </Field>
            <Field label="Untertitel (mehrzeilig)">
              <textarea style={{ ...inputStyle, resize: "vertical" }} rows={2} value={subtitle} onChange={(e) => setSubtitle(e.target.value)} />
            </Field>
            <div style={{ display: "flex", gap: 10 }}>
              <div style={{ flex: 1 }}>
                <Field label="Datum / Zeit">
                  <input style={inputStyle} value={dateLine} onChange={(e) => setDateLine(e.target.value)} />
                </Field>
              </div>
              <div style={{ flex: 1 }}>
                <Field label="Info-Zeile">
                  <input style={inputStyle} value={infoLine} onChange={(e) => setInfoLine(e.target.value)} />
                </Field>
              </div>
            </div>
          </Section>

          <Section
            title={`Positionen (${items.length})`}
            action={
              <button style={smallBtn} onClick={() => setItems([...items, { id: uid(), name: "", price: "" }])}>
                + Position
              </button>
            }
          >
            {items.length === 0 && (
              <p style={{ fontSize: 13, color: "#5a6672", margin: 0 }}>Noch keine Positionen – füge oben eine hinzu.</p>
            )}
            {items.map((it) => (
              <div key={it.id} className="item-row">
                <input
                  className="name-input"
                  style={inputStyle}
                  placeholder="Bezeichnung"
                  value={it.name}
                  onChange={(e) => updateItem(it.id, "name", e.target.value)}
                />
                <input
                  className="price-input"
                  style={inputStyle}
                  placeholder="0.00"
                  value={it.price}
                  onChange={(e) => updateItem(it.id, "price", e.target.value)}
                />
                <button
                  className="remove-btn"
                  style={{ ...smallBtn, color: "#a33" }}
                  aria-label={`Position ${it.name || "ohne Namen"} entfernen`}
                  onClick={() => setItems(items.filter((x) => x.id !== it.id))}
                >
                  ✕
                </button>
              </div>
            ))}
            <Field label="Währung der Positionen">
              <input style={{ ...inputStyle, width: 100 }} value={itemCurrency} onChange={(e) => setItemCurrency(e.target.value)} />
            </Field>
          </Section>

          <Section
            title={`Zusatzzeilen (${extras.length})`}
            action={
              <button style={smallBtn} onClick={() => setExtras([...extras, { id: uid(), label: "", value: "" }])}>
                + Zeile
              </button>
            }
          >
            {extras.map((ex) => (
              <div key={ex.id} style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                <input
                  style={{ ...inputStyle, flex: 3 }}
                  placeholder="z.B. Sell fee"
                  value={ex.label}
                  onChange={(e) => updateExtra(ex.id, "label", e.target.value)}
                />
                <input
                  style={{ ...inputStyle, flex: 1, textAlign: "right" }}
                  placeholder="-2.0%"
                  value={ex.value}
                  onChange={(e) => updateExtra(ex.id, "value", e.target.value)}
                />
                <button
                  style={{ ...smallBtn, color: "#a33" }}
                  aria-label="Zeile entfernen"
                  onClick={() => setExtras(extras.filter((x) => x.id !== ex.id))}
                >
                  ✕
                </button>
              </div>
            ))}
          </Section>

          <Section title="Total & Fuss">
            <div style={{ display: "flex", gap: 10 }}>
              <div style={{ flex: 1 }}>
                <Field label={`Total überschreiben (leer = Summe: ${autoTotal.toFixed(2)})`}>
                  <input style={inputStyle} placeholder="automatisch" value={totalOverride} onChange={(e) => setTotalOverride(e.target.value)} />
                </Field>
              </div>
              <div style={{ width: 130 }}>
                <Field label="Total-Währung">
                  <input
                    style={{ ...inputStyle, opacity: syncTotalCurrency ? 0.55 : 1 }}
                    value={effectiveTotalCurrency}
                    disabled={syncTotalCurrency}
                    onChange={(e) => setTotalCurrency(e.target.value)}
                  />
                </Field>
              </div>
            </div>
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, margin: "-2px 0 12px", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={syncTotalCurrency}
                onChange={(e) => setSyncTotalCurrency(e.target.checked)}
              />
              Total-Währung automatisch von den Positionen übernehmen
            </label>
            <Field label="Fusszeilen (mehrzeilig)">
              <textarea style={{ ...inputStyle, resize: "vertical" }} rows={2} value={footer} onChange={(e) => setFooter(e.target.value)} />
            </Field>
            <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
              <div style={{ flex: 1 }}>
                <Field label="Barcode-Nummer">
                  <input style={inputStyle} value={barcode} onChange={(e) => setBarcode(e.target.value)} />
                </Field>
              </div>
              <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, marginBottom: 10, cursor: "pointer" }}>
                <input type="checkbox" checked={showBarcode} onChange={(e) => setShowBarcode(e.target.checked)} />
                Barcode anzeigen
              </label>
            </div>
          </Section>

          <button
            onClick={() => window.print()}
            style={{
              width: "100%",
              padding: "12px 16px",
              fontSize: 15,
              fontWeight: 600,
              color: "#fff",
              background: "#2b3540",
              border: "none",
              borderRadius: 10,
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            Als PDF drucken
          </button>
        </div>

        {/* ---------- Rechte Seite: Live-Vorschau (Kassenbon) ---------- */}
        <div style={{ flex: "0 0 auto", margin: "0 auto" }}>
          <div
            className="print-area receipt-preview"
            style={{
              width: 300,
              background: t.paper,
              color: t.ink,
              fontFamily: t.font,
              fontSize: 12.5,
              lineHeight: 1.45,
              padding: "26px 18px 30px",
              boxShadow: t.shadow,
              /* Zackenkante oben/unten nur bei Bonpapier-Vorlagen */
              clipPath: t.jagged
                ? "polygon(0 8px, 3% 0, 6% 8px, 9% 0, 12% 8px, 15% 0, 18% 8px, 21% 0, 24% 8px, 27% 0, 30% 8px, 33% 0, 36% 8px, 39% 0, 42% 8px, 45% 0, 48% 8px, 51% 0, 54% 8px, 57% 0, 60% 8px, 63% 0, 66% 8px, 69% 0, 72% 8px, 75% 0, 78% 8px, 81% 0, 84% 8px, 87% 0, 90% 8px, 93% 0, 96% 8px, 100% 0, 100% calc(100% - 8px), 97% 100%, 94% calc(100% - 8px), 91% 100%, 88% calc(100% - 8px), 85% 100%, 82% calc(100% - 8px), 79% 100%, 76% calc(100% - 8px), 73% 100%, 70% calc(100% - 8px), 67% 100%, 64% calc(100% - 8px), 61% 100%, 58% calc(100% - 8px), 55% 100%, 52% calc(100% - 8px), 49% 100%, 46% calc(100% - 8px), 43% 100%, 40% calc(100% - 8px), 37% 100%, 34% calc(100% - 8px), 31% 100%, 28% calc(100% - 8px), 25% 100%, 22% calc(100% - 8px), 19% 100%, 16% calc(100% - 8px), 13% 100%, 10% calc(100% - 8px), 7% 100%, 4% calc(100% - 8px), 1% 100%, 0 calc(100% - 8px))"
                : "none",
              border: t.jagged ? "none" : `1px solid ${t.muted}33`,
            }}
          >
            <div style={{ textAlign: "center", fontSize: 22, fontWeight: t.titleWeight, marginBottom: 6, letterSpacing: t.jagged ? 0 : "0.03em" }}>
              {store}
            </div>
            {subtitle.split("\n").map((l, i) => (
              <div key={i} style={{ textAlign: "center", color: t.muted }}>{l}</div>
            ))}
            <div style={{ borderTop: t.rule, margin: "10px 0" }} />
            <div style={{ textAlign: "center" }}>{dateLine}</div>
            <div style={{ borderTop: t.rule, margin: "10px 0" }} />
            {infoLine && <div style={{ marginBottom: 8, fontSize: 11.5, color: t.muted }}>{infoLine}</div>}

            {items.map((it) => (
              <div key={it.id} style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                <span style={{ overflowWrap: "anywhere" }}>1 {it.name || "…"}</span>
                <span style={{ whiteSpace: "nowrap" }}>
                  {itemCurrency}{it.price || "0.00"}
                </span>
              </div>
            ))}

            <div style={{ borderTop: t.rule, margin: "10px 0" }} />
            <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: 15 }}>
              <span>TOTAL</span>
              <span>{totalText} {effectiveTotalCurrency}</span>
            </div>
            <div style={{ marginTop: 6, color: t.muted }}>
              {extras.map((ex) => (
                <div key={ex.id} style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>{ex.label}</span>
                  <span>{ex.value}</span>
                </div>
              ))}
            </div>

            <div style={{ borderTop: t.rule, margin: "12px 0 10px" }} />
            {footer.split("\n").map((l, i) => (
              <div key={i} style={{ textAlign: "center", fontWeight: t.titleWeight === 700 ? 700 : 600 }}>{l}</div>
            ))}

            {showBarcode && (
              <div style={{ textAlign: "center", marginTop: 14 }}>
                <Barcode value={barcode} color={t.ink} />
                <div style={{ letterSpacing: "0.15em" }}>{barcode}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
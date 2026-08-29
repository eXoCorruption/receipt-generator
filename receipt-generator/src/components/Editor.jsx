import { Field, Section, Row, Toggle } from "./ui.jsx";
import { inputStyle, smallBtn } from "./styles.js";
import { TEMPLATES, TAX_MODES, emptyItem, emptyExtra } from "../lib/model.js";
import { fromCents } from "../lib/money.js";

export default function Editor({ data, set, totals }) {
  const isInvoice = data.layout === "invoice";

  const setIn = (path, value) =>
    set((d) => ({ ...d, [path[0]]: { ...d[path[0]], [path[1]]: value } }));

  const updateItem = (id, key, val) =>
    set((d) => ({
      ...d,
      items: d.items.map((it) => (it.id === id ? { ...it, [key]: val } : it)),
    }));

  const updateExtra = (id, key, val) =>
    set((d) => ({
      ...d,
      extras: d.extras.map((ex) => (ex.id === id ? { ...ex, [key]: val } : ex)),
    }));

  return (
    <div>
      <Section title="Format">
        <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
          {[
            { key: "thermal", label: "Kassenbon 80 mm" },
            { key: "invoice", label: "Rechnung A4" },
          ].map((opt) => (
            <button
              key={opt.key}
              onClick={() => set((d) => ({ ...d, layout: opt.key }))}
              style={{
                flex: 1,
                padding: "10px 8px",
                borderRadius: 8,
                fontSize: 13.5,
                cursor: "pointer",
                fontFamily: "inherit",
                border: data.layout === opt.key ? "2px solid var(--ui-accent)" : "1px solid var(--ui-border)",
                background: data.layout === opt.key ? "var(--ui-accent-bg)" : "var(--ui-chip-bg)",
                color: "var(--ui-text)",
                fontWeight: data.layout === opt.key ? 600 : 400,
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <Field label="Vorlage">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))", gap: 8 }}>
            {Object.entries(TEMPLATES).map(([key, tpl]) => (
              <button
                key={key}
                onClick={() => set((d) => ({ ...d, template: key }))}
                style={{
                  padding: "12px 8px",
                  borderRadius: 8,
                  border: key === data.template ? "2px solid var(--ui-accent)" : "1px solid var(--ui-border)",
                  background: tpl.paper,
                  color: tpl.ink,
                  fontSize: 12.5,
                  cursor: "pointer",
                  fontFamily: tpl.font === "Courier" ? "monospace" : tpl.font === "Times-Roman" ? "serif" : "sans-serif",
                }}
              >
                {tpl.label}
              </button>
            ))}
          </div>
        </Field>
      </Section>

      <Section title={isInvoice ? "Absender" : "Kopf"}>
        <Field label="Name">
          <input style={inputStyle} value={data.seller.name} onChange={(e) => setIn(["seller", "name"], e.target.value)} />
        </Field>
        <Field label="Adresse (mehrzeilig)">
          <textarea
            style={{ ...inputStyle, resize: "vertical" }}
            rows={2}
            value={data.seller.address}
            onChange={(e) => setIn(["seller", "address"], e.target.value)}
          />
        </Field>
        <Field label="Steuer-/UID-Nummer">
          <input style={inputStyle} value={data.seller.taxId} onChange={(e) => setIn(["seller", "taxId"], e.target.value)} />
        </Field>
        {isInvoice && (
          <Field label="Kontakt">
            <input style={inputStyle} value={data.seller.contact} onChange={(e) => setIn(["seller", "contact"], e.target.value)} />
          </Field>
        )}
      </Section>

      {isInvoice && (
        <Section title="Empfänger">
          <Field label="Name">
            <input style={inputStyle} value={data.buyer.name} onChange={(e) => setIn(["buyer", "name"], e.target.value)} />
          </Field>
          <Field label="Adresse (mehrzeilig)">
            <textarea
              style={{ ...inputStyle, resize: "vertical" }}
              rows={2}
              value={data.buyer.address}
              onChange={(e) => setIn(["buyer", "address"], e.target.value)}
            />
          </Field>
        </Section>
      )}

      <Section title="Belegdaten">
        <Row>
          <div style={{ flex: 1 }}>
            <Field label="Bezeichnung">
              <input style={inputStyle} value={data.meta.title} onChange={(e) => setIn(["meta", "title"], e.target.value)} />
            </Field>
          </div>
          <div style={{ flex: 1 }}>
            <Field label="Nummer">
              <input style={inputStyle} value={data.meta.number} onChange={(e) => setIn(["meta", "number"], e.target.value)} />
            </Field>
          </div>
        </Row>
        <Row>
          <div style={{ flex: 1 }}>
            <Field label="Datum">
              <input style={inputStyle} value={data.meta.date} onChange={(e) => setIn(["meta", "date"], e.target.value)} />
            </Field>
          </div>
          {isInvoice && (
            <div style={{ flex: 1 }}>
              <Field label="Fällig am">
                <input style={inputStyle} value={data.meta.dueDate} onChange={(e) => setIn(["meta", "dueDate"], e.target.value)} />
              </Field>
            </div>
          )}
        </Row>
        <Field label="Info-Zeile">
          <input style={inputStyle} value={data.meta.info} onChange={(e) => setIn(["meta", "info"], e.target.value)} />
        </Field>
      </Section>

      <Section
        title={`Positionen (${data.items.length})`}
        action={
          <button style={smallBtn} onClick={() => set((d) => ({ ...d, items: [...d.items, emptyItem()] }))}>
            + Position
          </button>
        }
      >
        <div style={{ display: "flex", gap: 8, fontSize: 11, color: "var(--ui-label)", marginBottom: 5, fontWeight: 600 }}>
          <span style={{ flex: 3 }}>Bezeichnung</span>
          <span style={{ flex: 1 }}>Menge</span>
          <span style={{ flex: 1 }}>Preis</span>
          <span style={{ width: 30 }} />
        </div>

        {data.items.length === 0 && (
          <p style={{ fontSize: 13, color: "var(--ui-label)", margin: 0 }}>
            Noch keine Positionen – füge oben eine hinzu.
          </p>
        )}

        {data.items.map((it) => (
          <div key={it.id} className="item-row">
            <input
              className="name-input"
              style={inputStyle}
              placeholder="Bezeichnung"
              value={it.name}
              onChange={(e) => updateItem(it.id, "name", e.target.value)}
            />
            <input
              className="qty-input"
              style={{ ...inputStyle, textAlign: "right" }}
              placeholder="1"
              inputMode="decimal"
              value={it.qty}
              onChange={(e) => updateItem(it.id, "qty", e.target.value)}
            />
            <input
              className="price-input"
              style={{ ...inputStyle, textAlign: "right" }}
              placeholder="0.00"
              inputMode="decimal"
              value={it.price}
              onChange={(e) => updateItem(it.id, "price", e.target.value)}
            />
            <button
              className="remove-btn"
              style={{ ...smallBtn, color: "#c0392b" }}
              aria-label={`Position ${it.name || "ohne Namen"} entfernen`}
              onClick={() => set((d) => ({ ...d, items: d.items.filter((x) => x.id !== it.id) }))}
            >
              ✕
            </button>
          </div>
        ))}
      </Section>

      <Section
        title={`Zu-/Abschläge (${data.extras.length})`}
        action={
          <button style={smallBtn} onClick={() => set((d) => ({ ...d, extras: [...d.extras, emptyExtra()] }))}>
            + Zeile
          </button>
        }
      >
        <p style={{ fontSize: 12, color: "var(--ui-label)", margin: "0 0 10px" }}>
          Prozentwerte wie <code>-10%</code> rechnen auf die Zwischensumme, feste Beträge wie{" "}
          <code>4.90</code> werden direkt addiert.
        </p>
        {data.extras.map((ex) => (
          <div key={ex.id} style={{ display: "flex", gap: 8, marginBottom: 8 }}>
            <input
              style={{ ...inputStyle, flex: 3 }}
              placeholder="z.B. Versandkosten"
              value={ex.label}
              onChange={(e) => updateExtra(ex.id, "label", e.target.value)}
            />
            <input
              style={{ ...inputStyle, flex: 1, textAlign: "right" }}
              placeholder="-10%"
              value={ex.value}
              onChange={(e) => updateExtra(ex.id, "value", e.target.value)}
            />
            <button
              style={{ ...smallBtn, color: "#c0392b" }}
              aria-label="Zeile entfernen"
              onClick={() => set((d) => ({ ...d, extras: d.extras.filter((x) => x.id !== ex.id) }))}
            >
              ✕
            </button>
          </div>
        ))}
      </Section>

      <Section title="Währung, Steuer & Total">
        <Row>
          <div style={{ width: 110 }}>
            <Field label="Währung">
              <input style={inputStyle} value={data.currency} onChange={(e) => set((d) => ({ ...d, currency: e.target.value }))} />
            </Field>
          </div>
          <div style={{ width: 110 }}>
            <Field label="Satz (%)">
              <input
                style={inputStyle}
                inputMode="decimal"
                value={data.taxRate}
                onChange={(e) => set((d) => ({ ...d, taxRate: e.target.value }))}
              />
            </Field>
          </div>
          <div style={{ flex: 1 }}>
            <Field label="Steuer">
              <select
                style={inputStyle}
                value={data.taxMode}
                onChange={(e) => set((d) => ({ ...d, taxMode: e.target.value }))}
              >
                {TAX_MODES.map((m) => (
                  <option key={m.key} value={m.key}>{m.label}</option>
                ))}
              </select>
            </Field>
          </div>
        </Row>

        <Field
          label="Total überschreiben"
          hint={`Leer lassen = berechnet (${fromCents(totals.total)} ${data.currency})`}
        >
          <input
            style={inputStyle}
            placeholder="automatisch"
            value={data.totalOverride}
            onChange={(e) => set((d) => ({ ...d, totalOverride: e.target.value }))}
          />
        </Field>

        <Field label="Zahlungshinweis">
          <input style={inputStyle} value={data.payment} onChange={(e) => set((d) => ({ ...d, payment: e.target.value }))} />
        </Field>
      </Section>

      <Section title="Fusszeile & Barcode">
        <Field label="Fusszeilen (mehrzeilig)">
          <textarea
            style={{ ...inputStyle, resize: "vertical" }}
            rows={2}
            value={data.footer}
            onChange={(e) => set((d) => ({ ...d, footer: e.target.value }))}
          />
        </Field>
        {isInvoice && (
          <Field label="Anmerkungen">
            <textarea
              style={{ ...inputStyle, resize: "vertical" }}
              rows={2}
              value={data.notes}
              onChange={(e) => set((d) => ({ ...d, notes: e.target.value }))}
            />
          </Field>
        )}
        <Toggle checked={data.showBarcode} onChange={(v) => set((d) => ({ ...d, showBarcode: v }))}>
          Barcode anzeigen
        </Toggle>
        {data.showBarcode && (
          <Field label="Barcode-Nummer" hint="Dekorativ – kein scanbarer EAN-Code.">
            <input style={inputStyle} value={data.barcode} onChange={(e) => set((d) => ({ ...d, barcode: e.target.value }))} />
          </Field>
        )}
      </Section>
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from "react";

import { usePDF } from "@react-pdf/renderer";
import ThermalReceipt from "../pdf/ThermalReceipt.jsx";
import InvoiceA4 from "../pdf/InvoiceA4.jsx";

/** Beim Tippen nicht bei jedem Anschlag ein PDF rendern. */
function useDebounced(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

function buildDoc(data) {
  return data.layout === "invoice" ? <InvoiceA4 data={data} /> : <ThermalReceipt data={data} />;
}

function slug(s) {
  return String(s || "beleg")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase() || "beleg";
}

export default function PdfPreview({ data }) {
  const debouncedData = useDebounced(data, 350);
  const doc = useMemo(() => buildDoc(debouncedData), [debouncedData]);

  const [instance, updateInstance] = usePDF({ document: doc });

  // Erste Render-Runde macht usePDF selbst; danach bei jeder Änderung nachziehen.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    updateInstance(doc);
  }, [doc, updateInstance]);

  // usePDF behält die bisherige URL, solange neu gerendert wird –
  // die Vorschau bleibt also stehen statt weiss zu blitzen.
  const stableUrl = instance.url;

  const filename = `${slug(debouncedData.meta.title)}-${slug(debouncedData.meta.number)}.pdf`;

  return (
    <div style={{ position: "sticky", top: 20 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          marginBottom: 10,
        }}
      >
        <span style={{ fontSize: 12.5, color: "var(--ui-label)" }}>
          {instance.loading ? "PDF wird erzeugt…" : instance.error ? "Fehler" : "Live-Vorschau"}
        </span>

        <a
          href={instance.url ?? "#"}
          download={filename}
          aria-disabled={!instance.url}
          onClick={(e) => {
            if (!instance.url) e.preventDefault();
          }}
          style={{
            padding: "10px 18px",
            fontSize: 14.5,
            fontWeight: 600,
            color: "#fff",
            background: instance.url ? "var(--ui-accent)" : "var(--ui-label)",
            borderRadius: 9,
            textDecoration: "none",
            cursor: instance.url ? "pointer" : "not-allowed",
          }}
        >
          PDF herunterladen
        </a>
      </div>

      {instance.error && (
        <pre
          style={{
            background: "#fdeaea",
            color: "#8a1f1f",
            padding: 12,
            borderRadius: 8,
            fontSize: 12,
            whiteSpace: "pre-wrap",
          }}
        >
          {String(instance.error)}
        </pre>
      )}

      <div
        style={{
          border: "1px solid var(--ui-border)",
          borderRadius: 10,
          overflow: "hidden",
          background: "var(--ui-chip-bg)",
          height: "min(78vh, 900px)",
          opacity: instance.loading ? 0.65 : 1,
          transition: "opacity 120ms ease",
        }}
      >
        {stableUrl ? (
          <iframe
            src={`${stableUrl}#toolbar=0&navpanes=0&view=FitH`}
            title="PDF-Vorschau"
            style={{ width: "100%", height: "100%", border: "none" }}
          />
        ) : (
          <div style={{ padding: 24, fontSize: 14, color: "var(--ui-label)" }}>
            Vorschau wird geladen…
          </div>
        )}
      </div>
    </div>
  );
}

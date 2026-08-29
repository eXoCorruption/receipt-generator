import { useEffect, useMemo, useState } from "react";
import Editor from "./components/Editor.jsx";
import PdfPreview from "./components/PdfPreview.jsx";
import { createInitialState } from "./lib/model.js";
import { calcTotals } from "./lib/money.js";

const STORAGE_KEY = "receipt-generator:draft:v1";

function loadDraft() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    // Defaults untermischen, damit ältere Entwürfe nach einem Update
    // keine fehlenden Felder haben.
    const base = createInitialState();
    const saved = JSON.parse(raw);
    return {
      ...base,
      ...saved,
      seller: { ...base.seller, ...saved.seller },
      buyer: { ...base.buyer, ...saved.buyer },
      meta: { ...base.meta, ...saved.meta },
    };
  } catch {
    return createInitialState();
  }
}

export default function App() {
  const [data, setData] = useState(loadDraft);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Speicher voll oder blockiert – nicht schlimm, nur kein Entwurf.
    }
  }, [data]);

  const totals = useMemo(() => calcTotals(data), [data]);

  const reset = () => {
    if (confirm("Alle Eingaben zurücksetzen?")) setData(createInitialState());
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>Quittungs-Generator</h1>
          <p>Links ausfüllen, rechts das fertige PDF sehen – Download ohne Umweg über den Druckdialog.</p>
        </div>
        <button onClick={reset} className="reset-btn">Zurücksetzen</button>
      </header>

      <div className="app-grid">
        <div className="app-col-editor">
          <Editor data={data} set={setData} totals={totals} />
        </div>
        <div className="app-col-preview">
          <PdfPreview data={data} />
        </div>
      </div>
    </div>
  );
}

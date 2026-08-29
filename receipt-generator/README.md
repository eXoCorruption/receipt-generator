# Quittungs-Generator

Beleg-Generator mit Live-Vorschau und **echtem PDF-Download** – ohne Bezahlschranke,
ohne Umweg über den Druckdialog. Vite + React 19 + [@react-pdf/renderer](https://react-pdf.org).

## Loslegen

```bash
npm install
npm run dev
```

`npm install` ist nach dem Hinzufügen von `@react-pdf/renderer` einmal nötig.

## Was drin ist

**Zwei Formate, ein Formular**

- **Kassenbon 80 mm** – Bonrollen-Breite, Seitenhöhe wächst automatisch mit dem
  Inhalt, damit der Beleg ein durchgehender Streifen bleibt.
- **Rechnung A4** – Absender/Empfänger, Rechnungsnummer, Fälligkeit,
  Positionstabelle mit Menge und Einzelpreis, Summenblock, fixierte Fusszeile.

**Vier Vorlagen** (Klassisch, Thermodruck, Elegant, Business) – Farbe und Schrift
werden aus `src/lib/model.js` gesteuert.

**Rechnen**

- Alle Beträge laufen in ganzen Rappen durch `src/lib/money.js`, also keine
  Float-Fehler wie `0.1 + 0.2`.
- Zu-/Abschläge verstehen Prozente (`-10%`, auf die Zwischensumme) und feste
  Beträge (`4.90`).
- Steuer wahlweise aus, netto (aufschlagen) oder brutto (herausrechnen).
- Das Total lässt sich manuell überschreiben.

**Sonstiges**

- Der Entwurf wird in `localStorage` gesichert und beim nächsten Öffnen geladen.
- Dark Mode folgt der Systemeinstellung.
- Der Barcode ist dekorativ – er erzeugt aus der Nummer ein stabiles Muster,
  ist aber kein scanbarer EAN-/Code-128-Code.

## Aufbau

```
src/
├── App.jsx                    State, Layout, localStorage
├── index.css                  Design-Tokens (hell/dunkel) + Layout
├── lib/
│   ├── model.js               Startzustand, Vorlagen, Steuermodi
│   ├── money.js               Beträge in Cents, calcTotals()
│   └── barcode.js             deterministische Balkengeometrie
├── components/
│   ├── Editor.jsx             das Formular
│   ├── PdfPreview.jsx         debounced usePDF + iframe + Download
│   ├── ui.jsx                 Field / Section / Toggle / Row
│   └── styles.js              geteilte Inline-Styles
└── pdf/
    ├── ThermalReceipt.jsx     80-mm-Bon
    ├── InvoiceA4.jsx          A4-Rechnung
    └── Barcode.jsx            Balken als PDF-Vektoren
```

## Warum @react-pdf/renderer

Das PDF entsteht direkt im Browser als Vektor-Dokument: Text bleibt kopier- und
durchsuchbar, die Datei ist ein paar Kilobyte gross, und es braucht keinen
Server. `html2canvas` hätte stattdessen ein Bild eingebettet, der Druckdialog
hätte den Nutzer einen Extraschritt gekostet.

Verwendet werden nur die **in PDF eingebauten Standardschriften** (Courier,
Helvetica, Times) – dadurch lädt nichts nach und die App funktioniert offline.
Eigene Schriften gingen über `Font.register()`.

### Fallstricke, falls du erweiterst

- `fontFamily` nie auf `undefined` setzen – react-pdf berechnet dann die
  Texthöhe falsch und Elemente überlappen.
- Der Bon braucht eine explizite Seitenhöhe. `estimateHeight()` in
  `ThermalReceipt.jsx` schätzt sie inklusive Zeilenumbrüchen; wer Zeilen
  hinzufügt, muss sie dort mitzählen, sonst kippt der Beleg auf Seite 2.

## Skripte

| Befehl | Zweck |
| --- | --- |
| `npm run dev` | Dev-Server mit HMR |
| `npm run build` | Produktions-Build nach `dist/` |
| `npm run preview` | Build lokal testen |
| `npm run lint` | Oxlint |

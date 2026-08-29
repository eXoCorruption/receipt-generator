import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import BarcodePdf from "./Barcode.jsx";
import { TEMPLATES } from "../lib/model.js";
import { calcTotals, fromCents } from "../lib/money.js";

const MM = 2.83465;
const PAGE_WIDTH = 80 * MM; // 80-mm-Bonrolle
const PAD_X = 14;
const PAD_Y = 18;

const lines = (s) => String(s ?? "").split("\n").filter((l) => l.trim() !== "");

const CONTENT_WIDTH = PAGE_WIDTH - PAD_X * 2;
const LH = 1.35; // muss zu style.page.lineHeight passen

/** Zeilenhöhe inkl. Durchschuss für eine gegebene Schriftgrösse. */
const lh = (fontSize) => fontSize * LH;

/**
 * Wie viele Zeilen braucht ein Text? Courier ist monospace (0.6 em pro Zeichen),
 * bei Times/Helvetica rechnen wir mit einer durchschnittlichen Glyphenbreite.
 */
function lineCount(text, fontSize, width, mono) {
  const charWidth = fontSize * (mono ? 0.6 : 0.5);
  const perLine = Math.max(1, Math.floor(width / charWidth));
  return String(text ?? "")
    .split("\n")
    .reduce((n, l) => n + Math.max(1, Math.ceil(l.length / perLine)), 0);
}

/**
 * Bonrollen haben keine feste Seitenhöhe – wir schätzen sie aus dem Inhalt,
 * damit das PDF ein durchgehender Streifen bleibt statt umzubrechen.
 * Lieber etwas zu grosszügig als ein ungewollter Seitenumbruch.
 */
function estimateHeight(data, totals, mono) {
  const ruleH = mono ? lh(8) + 10 : 0.7 + 12; // Trennlinie inkl. Abstand
  let h = PAD_Y * 2;

  h += lh(14) + 3; // Titel
  h += lineCount(data.seller.address, 8, CONTENT_WIDTH, mono) * lh(8);
  if (data.seller.taxId) h += lh(8);

  h += ruleH;
  h += lh(8.5); // Datum
  if (data.meta.number) h += lh(8);
  h += ruleH;

  if (data.meta.info) h += lineCount(data.meta.info, 7.5, CONTENT_WIDTH, mono) * lh(7.5) + 6;

  // Positionen: Name teilt sich die Zeile mit dem Betrag
  const nameWidth = CONTENT_WIDTH * 0.62;
  for (const l of totals.lines) {
    h += lineCount(`${l.qty} ${l.name}`, 8.5, nameWidth, mono) * lh(8.5) + 1.5;
  }

  h += ruleH;

  if (totals.extras.length > 0) h += (totals.extras.length + 1) * (lh(7.5) + 1.5) + 3;
  if (data.taxMode !== "none") h += lh(7.5) + 1.5;

  h += lh(11) + 2; // Total
  if (data.payment) h += lh(7.5) + 4;

  h += ruleH;
  h += lineCount(data.footer, 9, CONTENT_WIDTH, mono) * lh(9);

  if (data.showBarcode) h += 10 + 30 + lh(8) + 2;

  return Math.max(240, Math.ceil(h + 10)); // kleine Sicherheitsreserve
}

export default function ThermalReceipt({ data }) {
  const t = TEMPLATES[data.template] ?? TEMPLATES.classic;
  const totals = calcTotals(data);
  const cur = data.currency;
  const mono = t.font === "Courier";

  const s = StyleSheet.create({
    page: {
      backgroundColor: t.paper,
      color: t.ink,
      fontFamily: t.font,
      fontSize: 8.5,
      lineHeight: 1.35,
      paddingHorizontal: PAD_X,
      paddingVertical: PAD_Y,
    },
    title: { fontSize: 14, fontWeight: "bold", textAlign: "center", marginBottom: 3 },
    center: { textAlign: "center", color: t.muted, fontSize: 8 },
    rule: { color: t.rule, fontSize: 8, marginVertical: 5, textAlign: "center" },
    solidRule: {
      borderBottomWidth: 0.7,
      borderBottomColor: t.rule,
      marginVertical: 6,
    },
    info: { color: t.muted, fontSize: 7.5, marginBottom: 6 },
    row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 1.5 },
    name: { flex: 1, paddingRight: 6 },
    amount: { textAlign: "right" },
    totalRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      fontSize: 11,
      fontWeight: "bold",
      marginTop: 2,
    },
    small: { color: t.muted, fontSize: 7.5 },
    footer: { textAlign: "center", fontWeight: "bold", fontSize: 9 },
    barcodeWrap: { alignItems: "center", marginTop: 10 },
    barcodeText: { textAlign: "center", fontSize: 8, letterSpacing: 2, marginTop: 2 },
  });

  // Gestrichelte Linie: bei Monospace als Zeichenkette (echter Bon-Look),
  // sonst als feine Volllinie.
  const rule = mono ? (
    <Text style={s.rule}>{"-".repeat(34)}</Text>
  ) : (
    <View style={s.solidRule} />
  );

  const height = estimateHeight(data, totals, mono);

  return (
    <Document title={`${data.meta.title} ${data.meta.number}`} author={data.seller.name}>
      <Page size={[PAGE_WIDTH, height]} style={s.page}>
        <Text style={s.title}>{data.seller.name || " "}</Text>
        {lines(data.seller.address).map((l, i) => (
          <Text key={i} style={s.center}>{l}</Text>
        ))}
        {!!data.seller.taxId && <Text style={s.center}>{data.seller.taxId}</Text>}

        {rule}
        <Text style={{ textAlign: "center" }}>{data.meta.date}</Text>
        {!!data.meta.number && (
          <Text style={s.center}>
            {data.meta.title} {data.meta.number}
          </Text>
        )}
        {rule}

        {!!data.meta.info && <Text style={s.info}>{data.meta.info}</Text>}

        {totals.lines.map((l) => (
          <View key={l.id} style={s.row}>
            <Text style={s.name}>
              {l.qty} {l.name || "…"}
            </Text>
            <Text style={s.amount}>
              {cur} {fromCents(l.lineTotal)}
            </Text>
          </View>
        ))}

        {rule}

        {totals.extras.length > 0 && (
          <View style={{ marginBottom: 3 }}>
            <View style={s.row}>
              <Text style={s.small}>Zwischensumme</Text>
              <Text style={[s.small, s.amount]}>
                {cur} {fromCents(totals.subtotal)}
              </Text>
            </View>
            {totals.extras.map((ex) => (
              <View key={ex.id} style={s.row}>
                <Text style={s.small}>{ex.label || "—"}</Text>
                <Text style={[s.small, s.amount]}>
                  {ex.value?.trim().endsWith("%")
                    ? `${ex.value} · ${fromCents(ex.amount)}`
                    : fromCents(ex.amount)}
                </Text>
              </View>
            ))}
          </View>
        )}

        {data.taxMode !== "none" && totals.rate > 0 && (
          <View style={s.row}>
            <Text style={s.small}>
              MWST {totals.rate}% {data.taxMode === "gross" ? "(enthalten)" : ""}
            </Text>
            <Text style={[s.small, s.amount]}>
              {cur} {fromCents(totals.taxAmount)}
            </Text>
          </View>
        )}

        <View style={s.totalRow}>
          <Text>TOTAL</Text>
          <Text>
            {totals.displayTotal} {cur}
          </Text>
        </View>

        {!!data.payment && <Text style={[s.small, { marginTop: 4 }]}>{data.payment}</Text>}

        {rule}
        {lines(data.footer).map((l, i) => (
          <Text key={i} style={s.footer}>{l}</Text>
        ))}

        {data.showBarcode && (
          <View style={s.barcodeWrap}>
            <BarcodePdf value={data.barcode} color={t.ink} width={140} height={30} />
            <Text style={s.barcodeText}>{data.barcode}</Text>
          </View>
        )}
      </Page>
    </Document>
  );
}

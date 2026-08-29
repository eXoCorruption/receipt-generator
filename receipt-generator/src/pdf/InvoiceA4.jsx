import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import BarcodePdf from "./Barcode.jsx";
import { TEMPLATES } from "../lib/model.js";
import { calcTotals, fromCents } from "../lib/money.js";

const lines = (s) => String(s ?? "").split("\n").filter((l) => l.trim() !== "");

export default function InvoiceA4({ data }) {
  const t = TEMPLATES[data.template] ?? TEMPLATES.business;
  const totals = calcTotals(data);
  const cur = data.currency;

  const s = StyleSheet.create({
    page: {
      backgroundColor: t.paper,
      color: t.ink,
      fontFamily: t.font,
      fontSize: 9.5,
      lineHeight: 1.45,
      paddingHorizontal: 48,
      paddingTop: 44,
      paddingBottom: 60,
    },
    head: { flexDirection: "row", justifyContent: "space-between", marginBottom: 28 },
    sellerName: { fontSize: 15, fontWeight: "bold", color: t.accent },
    muted: { color: t.muted },
    docTitle: {
      fontSize: 22,
      fontWeight: "bold",
      lineHeight: 1.2,
      textAlign: "right",
      color: t.accent,
      marginBottom: 4,
    },
    metaRow: { flexDirection: "row", justifyContent: "flex-end", gap: 8 },
    metaLabel: { color: t.muted, textAlign: "right" },
    metaValue: { width: 92, textAlign: "right" },

    parties: { flexDirection: "row", justifyContent: "space-between", marginBottom: 26 },
    partyBox: { width: "48%" },
    partyLabel: {
      fontSize: 7.5,
      letterSpacing: 1,
      color: t.muted,
      marginBottom: 4,
      textTransform: "uppercase",
    },
    partyName: { fontWeight: "bold", marginBottom: 1 },

    tableHead: {
      flexDirection: "row",
      borderBottomWidth: 1,
      borderBottomColor: t.accent,
      paddingBottom: 5,
      marginBottom: 4,
      fontSize: 7.5,
      letterSpacing: 0.8,
      color: t.muted,
      textTransform: "uppercase",
    },
    tableRow: {
      flexDirection: "row",
      paddingVertical: 4,
      borderBottomWidth: 0.5,
      borderBottomColor: t.rule,
    },
    cDesc: { flex: 1, paddingRight: 8 },
    cQty: { width: 46, textAlign: "right" },
    cUnit: { width: 72, textAlign: "right" },
    cSum: { width: 78, textAlign: "right" },

    sumWrap: { flexDirection: "row", justifyContent: "flex-end", marginTop: 14 },
    sumBox: { width: 240 },
    sumRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 2.5 },
    sumTotal: {
      flexDirection: "row",
      justifyContent: "space-between",
      paddingVertical: 7,
      marginTop: 6,
      borderTopWidth: 1.2,
      borderTopColor: t.accent,
      fontSize: 13,
      fontWeight: "bold",
    },

    notes: { marginTop: 30, fontSize: 9, color: t.muted },
    footer: {
      position: "absolute",
      bottom: 26,
      left: 48,
      right: 48,
      borderTopWidth: 0.5,
      borderTopColor: t.rule,
      paddingTop: 8,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-end",
      fontSize: 7.5,
      color: t.muted,
    },
  });

  const metaLine = (label, value) =>
    value ? (
      <View style={s.metaRow}>
        <Text style={s.metaLabel}>{label}</Text>
        <Text style={s.metaValue}>{value}</Text>
      </View>
    ) : null;

  return (
    <Document title={`${data.meta.title} ${data.meta.number}`} author={data.seller.name}>
      <Page size="A4" style={s.page}>
        <View style={s.head}>
          <View style={{ width: "50%" }}>
            <Text style={s.sellerName}>{data.seller.name || " "}</Text>
            {lines(data.seller.address).map((l, i) => (
              <Text key={i} style={s.muted}>{l}</Text>
            ))}
            {!!data.seller.contact && <Text style={s.muted}>{data.seller.contact}</Text>}
            {!!data.seller.taxId && <Text style={s.muted}>{data.seller.taxId}</Text>}
          </View>
          <View style={{ width: "45%" }}>
            <Text style={s.docTitle}>{data.meta.title || "Rechnung"}</Text>
            {metaLine("Nummer", data.meta.number)}
            {metaLine("Datum", data.meta.date)}
            {metaLine("Fällig", data.meta.dueDate)}
          </View>
        </View>

        <View style={s.parties}>
          <View style={s.partyBox}>
            <Text style={s.partyLabel}>Rechnung an</Text>
            <Text style={s.partyName}>{data.buyer.name || "—"}</Text>
            {lines(data.buyer.address).map((l, i) => (
              <Text key={i} style={s.muted}>{l}</Text>
            ))}
          </View>
          {!!data.meta.info && (
            <View style={s.partyBox}>
              <Text style={s.partyLabel}>Hinweis</Text>
              <Text style={s.muted}>{data.meta.info}</Text>
            </View>
          )}
        </View>

        <View style={s.tableHead}>
          <Text style={s.cDesc}>Bezeichnung</Text>
          <Text style={s.cQty}>Menge</Text>
          <Text style={s.cUnit}>Einzelpreis</Text>
          <Text style={s.cSum}>Betrag</Text>
        </View>

        {totals.lines.map((l) => (
          <View key={l.id} style={s.tableRow} wrap={false}>
            <Text style={s.cDesc}>{l.name || "…"}</Text>
            <Text style={s.cQty}>{l.qty}</Text>
            <Text style={s.cUnit}>{fromCents(l.unit)}</Text>
            <Text style={s.cSum}>{fromCents(l.lineTotal)}</Text>
          </View>
        ))}

        <View style={s.sumWrap}>
          <View style={s.sumBox}>
            <View style={s.sumRow}>
              <Text style={s.muted}>Zwischensumme</Text>
              <Text>{`${cur} ${fromCents(totals.subtotal)}`}</Text>
            </View>

            {totals.extras.map((ex) => (
              <View key={ex.id} style={s.sumRow}>
                <Text style={s.muted}>
                  {ex.label || "—"}
                  {String(ex.value).trim().endsWith("%") ? ` (${ex.value})` : ""}
                </Text>
                <Text>{`${cur} ${fromCents(ex.amount)}`}</Text>
              </View>
            ))}

            {data.taxMode !== "none" && totals.rate > 0 && (
              <>
                <View style={s.sumRow}>
                  <Text style={s.muted}>Netto</Text>
                  <Text>{`${cur} ${fromCents(totals.netOfTax)}`}</Text>
                </View>
                <View style={s.sumRow}>
                  <Text style={s.muted}>
                    MWST {totals.rate}%{data.taxMode === "gross" ? " (enthalten)" : ""}
                  </Text>
                  <Text>{`${cur} ${fromCents(totals.taxAmount)}`}</Text>
                </View>
              </>
            )}

            <View style={s.sumTotal}>
              <Text>Total</Text>
              <Text>{`${totals.displayTotal} ${cur}`}</Text>
            </View>

            {!!data.payment && (
              <Text style={[s.muted, { marginTop: 4, textAlign: "right" }]}>
                {data.payment}
              </Text>
            )}
          </View>
        </View>

        {!!data.notes && <Text style={s.notes}>{data.notes}</Text>}

        <View style={s.footer} fixed>
          <View>
            {lines(data.footer).map((l, i) => (
              <Text key={i}>{l}</Text>
            ))}
          </View>
          {data.showBarcode && (
            <View style={{ alignItems: "center" }}>
              <BarcodePdf value={data.barcode} color={t.muted} width={110} height={22} />
              <Text style={{ letterSpacing: 1.5, marginTop: 1 }}>{data.barcode}</Text>
            </View>
          )}
        </View>
      </Page>
    </Document>
  );
}

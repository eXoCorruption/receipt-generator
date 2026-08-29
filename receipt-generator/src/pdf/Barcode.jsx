import { Svg, Rect } from "@react-pdf/renderer";
import { buildBars } from "../lib/barcode.js";

/** Balkengrafik als echtes PDF-Vektor-Element. */
export default function BarcodePdf({ value, color = "#111", width = 150, height = 34 }) {
  const { bars, usedWidth } = buildBars(value);

  return (
    <Svg viewBox={`0 0 ${usedWidth} 44`} style={{ width, height }}>
      {bars.map((b, i) => (
        <Rect key={i} x={b.x} y={0} width={b.w} height={44} fill={color} />
      ))}
    </Svg>
  );
}

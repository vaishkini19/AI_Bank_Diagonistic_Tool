const RADIUS = 80;
const CX = 100;
const CY = 96;
const ARC_LENGTH = Math.PI * RADIUS; // length of a semicircle

function colorFor(pct) {
  if (pct >= 70) return "var(--accent-teal)";
  if (pct >= 40) return "var(--accent-amber)";
  return "var(--accent-red)";
}

export default function ConfidenceGauge({ pct }) {
  const clamped = Math.max(0, Math.min(100, pct));
  const offset = ARC_LENGTH * (1 - clamped / 100);
  const color = colorFor(clamped);

  return (
    <div className="gauge">
      <svg viewBox="0 0 200 116" width="220" height="128">
        <path
          d={`M ${CX - RADIUS} ${CY} A ${RADIUS} ${RADIUS} 0 0 1 ${CX + RADIUS} ${CY}`}
          className="gauge-track"
          fill="none"
        />
        <path
          d={`M ${CX - RADIUS} ${CY} A ${RADIUS} ${RADIUS} 0 0 1 ${CX + RADIUS} ${CY}`}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={ARC_LENGTH}
          strokeDashoffset={offset}
          className="gauge-fill"
        />
        <text x={CX} y={CY - 16} textAnchor="middle" className="gauge-value" fill={color}>
          {clamped}%
        </text>
        <text x={CX} y={CY + 4} textAnchor="middle" className="gauge-caption">
          confidence
        </text>
      </svg>
    </div>
  );
}
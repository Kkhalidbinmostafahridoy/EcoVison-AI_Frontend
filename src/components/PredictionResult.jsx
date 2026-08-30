/**
 * Renders the Five-Class Prediction → Confidence Score → XAI → Recommendation
 * part of the pipeline once the backend responds.
 */

// Per-class accent colours for probability bars
const CLASS_COLORS = {
  Cardboard: "#f59e0b",
  Glass:     "#06b6d4",
  Metal:     "#3b82f6",
  Paper:     "#a855f7",
  Plastic:   "#22c55e",
};

function getConfidenceColor(pct) {
  if (pct >= 90) return "#22c55e";
  if (pct >= 70) return "#f59e0b";
  return "#ef4444";
}

/** SVG ring showing confidence percentage */
function ConfidenceRing({ pct }) {
  const r = 34;
  const circ = 2 * Math.PI * r;
  const color = getConfidenceColor(pct);
  const offset = circ - (pct / 100) * circ;

  return (
    <div className="confidence-ring-wrap">
      <svg viewBox="0 0 88 88" aria-hidden="true">
        <circle cx="44" cy="44" r={r} className="confidence-ring-bg" />
        <circle
          cx="44" cy="44" r={r}
          className="confidence-ring-fill"
          stroke={color}
          strokeDasharray={circ}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="confidence-ring-label">
        <span>{pct}%</span>
        <small>conf</small>
      </div>
    </div>
  );
}

export default function PredictionResult({ result }) {
  if (!result) return null;

  const confidencePct = Math.round((result.confidence ?? 0) * 100);
  const isCascade = result.cascade_triggered;
  const classColor = CLASS_COLORS[result.predicted_class] ?? "#8b9bbf";

  return (
    <section className="results-grid" aria-label="Prediction results">
      {/* ── Left column: stats + probabilities + recommendation ── */}
      <div className="card" style={{ display: "flex", flexDirection: "column", gap: 0 }}>
        {/* Header: ring + class name */}
        <div className="confidence-header">
          <ConfidenceRing pct={confidencePct} />
          <div>
            <div
              className="predicted-class-name"
              style={{ color: classColor }}
            >
              {result.predicted_class}
            </div>
            <div className="predicted-meta">
              {result.inference_time_ms > 0 ? `${result.inference_time_ms} ms · ` : ""}
              {isCascade
                ? `${result.models_used?.length ?? 2} models used`
                : "Single model (fast path)"}
            </div>
            <div style={{ marginTop: 8 }}>
              <span className={`badge ${isCascade ? "badge-cascade" : "badge-fast"}`}>
                {isCascade ? "⚡ Cascade" : "✅ Fast path"}
              </span>
            </div>
          </div>
        </div>

        {/* Probability bars */}
        <div className="card-title" style={{ marginBottom: 12 }}>Class probabilities</div>
        {result.all_class_probabilities ? (
          <ul className="prob-list" aria-label="Class probability breakdown">
            {Object.entries(result.all_class_probabilities)
              .sort(([, a], [, b]) => b - a)
              .map(([cls, prob]) => (
                <li key={cls} className="prob-item">
                  <span
                    className="prob-label"
                    style={{ color: CLASS_COLORS[cls] ?? "var(--text-secondary)" }}
                  >
                    {cls}
                  </span>
                  <div className="prob-track" role="progressbar" aria-valuenow={Math.round(prob * 100)} aria-valuemin={0} aria-valuemax={100}>
                    <div
                      className="prob-fill"
                      style={{
                        width: `${prob * 100}%`,
                        background: CLASS_COLORS[cls] ?? "#8b9bbf",
                        opacity: cls === result.predicted_class ? 1 : 0.45,
                      }}
                    />
                  </div>
                  <span className="prob-value">{Math.round(prob * 100)}%</span>
                </li>
              ))}
          </ul>
        ) : (
          <div className="no-data-msg">No probability data available.</div>
        )}

        {/* Recommendation */}
        {result.recommendation ? (
          <div className="rec-card" style={{ marginTop: 20 }}>
            <div className="rec-bin">{result.recommendation.bin}</div>
            <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", margin: 0 }}>
              {result.recommendation.general_instruction}
            </p>
            {result.recommendation.bangladesh_note && (
              <p className="rec-note">
                🇧🇩 {result.recommendation.bangladesh_note}
              </p>
            )}
          </div>
        ) : (
          <div className="no-data-msg" style={{ marginTop: 16 }}>No recommendation available.</div>
        )}
      </div>

      {/* ── Right column: Grad-CAM ── */}
      <div className="card" style={{ display: "flex", flexDirection: "column" }}>
        <div className="card-title">Grad-CAM Explanation</div>
        <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginBottom: 16 }}>
          Highlighted regions show where the model focused its attention to make this prediction.
        </p>
        {result.heatmap_base64 ? (
          <>
            <img
              src={result.heatmap_base64}
              alt={`Grad-CAM heatmap overlay for ${result.predicted_class} prediction`}
              className="heatmap-img"
            />
            {result.explanation_text && (
              <p className="heatmap-caption">{result.explanation_text}</p>
            )}
          </>
        ) : (
          <div className="no-data-msg" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div>
              <div style={{ fontSize: "2rem", marginBottom: 8, textAlign: "center" }}>🔍</div>
              <div>No explanation available for this prediction.</div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

import { useEffect, useState } from "react";
import { getHistory } from "../api/client";

const CLASS_COLORS = {
  Cardboard: "#f59e0b",
  Glass:     "#06b6d4",
  Metal:     "#3b82f6",
  Paper:     "#a855f7",
  Plastic:   "#22c55e",
};

function ConfidencePill({ value }) {
  const pct = Math.round((value ?? 0) * 100);
  const color = pct >= 90 ? "#22c55e" : pct >= 70 ? "#f59e0b" : "#ef4444";
  return (
    <span
      style={{
        display: "inline-block",
        padding: "2px 10px",
        borderRadius: 99,
        fontSize: "0.78rem",
        fontWeight: 600,
        background: `${color}1a`,
        color,
        border: `1px solid ${color}40`,
      }}
    >
      {pct}%
    </span>
  );
}

export default function PredictionHistory({ refreshKey }) {
  const [items, setItems] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    getHistory(20).then(setItems).catch((e) => setError(e.message));
  }, [refreshKey]);

  return (
    <section className="history-section" aria-label="Prediction history">
      <div className="section-label">Recent predictions</div>

      {error && (
        <div className="error-banner" role="alert">
          <span aria-hidden="true">⚠️</span> {error}
        </div>
      )}

      <div className="history-table-wrap">
        <table className="history-table" id="history-table">
          <thead>
            <tr>
              <th scope="col">Time</th>
              <th scope="col">Class</th>
              <th scope="col">Confidence</th>
              <th scope="col">Path</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={4}>
                  <div className="empty-history">
                    No predictions yet — upload an image to get started 🌱
                  </div>
                </td>
              </tr>
            ) : (
              items.map((item, idx) => (
                <tr key={item.id ?? idx}>
                  <td>{new Date(item.created_at).toLocaleString()}</td>
                  <td>
                    <span style={{ color: CLASS_COLORS[item.predicted_class] ?? "var(--text-primary)", fontWeight: 500 }}>
                      {item.predicted_class}
                    </span>
                  </td>
                  <td>
                    <ConfidencePill value={item.confidence} />
                  </td>
                  <td>
                    <span
                      className={`badge ${item.cascade_triggered ? "badge-cascade" : "badge-fast"}`}
                      style={{ fontSize: "0.72rem" }}
                    >
                      {item.cascade_triggered ? "⚡ Cascade" : "✅ Fast"}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

import { useEffect, useState } from "react";
import { getAdminStats } from "../api/client";

const CLASS_COLORS = {
  Cardboard: "#f59e0b",
  Glass:     "#06b6d4",
  Metal:     "#3b82f6",
  Paper:     "#a855f7",
  Plastic:   "#22c55e",
};

/**
 * The "Admin Dashboard" box from the architecture: model performance,
 * waste-class distribution, and Bangladesh vs. International domain
 * breakdown so drift in production can be spotted early.
 */
export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    getAdminStats().then(setStats).catch((e) => setError(e.message));
  }, []);

  if (error) {
    return (
      <div className="error-banner" role="alert">
        <span aria-hidden="true">⚠️</span> Failed to load dashboard metrics: {error}
      </div>
    );
  }

  if (!stats) {
    return (
      <div style={{ padding: 40, textAlign: "center" }}>
        <div className="loading-bar"><div className="loading-bar-fill" /></div>
        <div className="loading-pulse" style={{ justifyContent: "center" }}>
          <div className="spinner" aria-hidden="true" />
          <span>Fetching admin metrics...</span>
        </div>
      </div>
    );
  }

  const totalClassCount = Object.values(stats.class_distribution || {}).reduce((a, b) => a + b, 0);
  const totalDomainCount = Object.values(stats.domain_breakdown || {}).reduce((a, b) => a + b, 0);

  return (
    <section aria-label="Admin Dashboard Overview">
      <div className="section-label">System Performance & Insights</div>

      {/* KPI Cards Grid */}
      <div className="stat-grid">
        <StatCard
          icon="📈"
          label="Total predictions"
          value={stats.total_predictions ?? 0}
        />
        <StatCard
          icon="🎯"
          label="Avg. confidence"
          value={`${Math.round((stats.average_confidence ?? 0) * 100)}%`}
        />
        <StatCard
          icon="⚡"
          label="Cascade trigger rate"
          value={`${Math.round((stats.cascade_trigger_rate ?? 0) * 100)}%`}
        />
        <StatCard
          icon="⏱️"
          label="Avg. latency"
          value={`${stats.average_latency_ms ?? 0} ms`}
        />
      </div>

      {/* Distribution Cards */}
      <div className="admin-two-col">
        {/* Class distribution */}
        <div className="card">
          <div className="card-title">Waste class distribution</div>
          {stats.class_distribution && Object.keys(stats.class_distribution).length > 0 ? (
            <div>
              {Object.entries(stats.class_distribution).map(([cls, count]) => {
                const pct = totalClassCount > 0 ? Math.round((count / totalClassCount) * 100) : 0;
                const dotColor = CLASS_COLORS[cls] || "var(--text-secondary)";
                return (
                  <div key={cls} className="dist-item">
                    <div className="dist-dot" style={{ background: dotColor }} />
                    <div className="dist-name">{cls}</div>
                    <div style={{ width: 120, height: 6, background: "var(--bg-card-alt)", borderRadius: 99, overflow: "hidden", margin: "0 12px" }}>
                      <div style={{ width: `${pct}%`, height: "100%", background: dotColor, borderRadius: 99 }} />
                    </div>
                    <div className="dist-count">{count} ({pct}%)</div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="no-data-msg">No class distribution data available.</div>
          )}
        </div>

        {/* Source Domain breakdown */}
        <div className="card">
          <div className="card-title">Source Domain Breakdown</div>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: 14 }}>
            Tracks dataset drift across client UI domains (Bangladesh vs. International).
          </p>
          {stats.domain_breakdown && Object.keys(stats.domain_breakdown).length > 0 ? (
            <div>
              {Object.entries(stats.domain_breakdown).map(([domain, count]) => {
                const pct = totalDomainCount > 0 ? Math.round((count / totalDomainCount) * 100) : 0;
                const icon = domain === "Bangladesh" || domain === "bangladesh" ? "🇧🇩" : domain === "International" || domain === "international" ? "🌍" : "🌐";
                return (
                  <div key={domain} className="dist-item">
                    <span style={{ fontSize: "1.1rem" }}>{icon}</span>
                    <div className="dist-name" style={{ textTransform: "capitalize" }}>{domain}</div>
                    <div style={{ width: 120, height: 6, background: "var(--bg-card-alt)", borderRadius: 99, overflow: "hidden", margin: "0 12px" }}>
                      <div style={{ width: `${pct}%`, height: "100%", background: "var(--blue)", borderRadius: 99 }} />
                    </div>
                    <div className="dist-count">{count} ({pct}%)</div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="no-data-msg">No domain breakdown data available.</div>
          )}
        </div>
      </div>
    </section>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <div className="stat-card">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div className="stat-label">{label}</div>
        <span style={{ fontSize: "1.2rem" }}>{icon}</span>
      </div>
      <div className="stat-value">{value}</div>
    </div>
  );
}

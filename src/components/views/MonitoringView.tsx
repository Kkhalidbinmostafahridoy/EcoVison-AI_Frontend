import React, { useState, useEffect } from "react";
import { getAnalyticsStats, checkHealth } from "@/api/client";
import { AdminStats } from "@/types/prediction";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Activity, Server, Cpu, Zap, ShieldAlert, CheckCircle2, RefreshCw, TrendingUp, TrendingDown } from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-950 border border-slate-700 p-3 rounded-lg shadow-xl text-xs space-y-1.5">
        <div className="font-bold text-slate-200 border-b border-slate-800 pb-1">{data.time}</div>
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-eco-400 inline-block" />
          <span className="text-slate-400">Avg Latency:</span>
          <span className="font-mono font-bold text-eco-400">{data.latencyMs} ms</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-blue-400 inline-block" />
          <span className="text-slate-400">Total Samples:</span>
          <span className="font-mono font-bold text-blue-400">{data.throughput}</span>
        </div>
      </div>
    );
  }
  return null;
};

interface KpiCardProps {
  label: string;
  value: string;
  sublabel: string;
  icon: React.ReactNode;
  trend?: "up" | "down" | "stable";
  accent?: string;
}

function KpiCard({ label, value, sublabel, icon, trend, accent = "text-slate-100" }: KpiCardProps) {
  return (
    <Card className="bg-slate-900 border-slate-800 p-4 space-y-2 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-16 h-16 rounded-bl-3xl bg-slate-800/30" />
      <div className="flex items-center justify-between text-xs text-slate-400 font-semibold uppercase tracking-wide">
        <span>{label}</span>
        <div className="text-slate-500">{icon}</div>
      </div>
      <div className={`text-2xl font-extrabold tracking-tight ${accent}`}>{value}</div>
      <div className="flex items-center gap-1 text-[11px]">
        {trend === "up" && <TrendingUp className="h-3 w-3 text-eco-400" />}
        {trend === "down" && <TrendingDown className="h-3 w-3 text-red-400" />}
        <span className="text-slate-400">{sublabel}</span>
      </div>
    </Card>
  );
}

export function MonitoringView() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLive, setIsLive] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [health, setHealth] = useState<any>(null);

  const loadLiveStats = () => {
    getAnalyticsStats()
      .then((data: any) => {
        setStats(data);
        setLastUpdated(new Date());
      })
      .catch((err) => console.error("Error fetching live telemetry:", err));
    checkHealth()
      .then((data) => setHealth(data))
      .catch(() => setHealth({ status: "unavailable", database_connected: false }));
  };

  useEffect(() => {
    loadLiveStats();
    if (!isLive) return;
    const interval = setInterval(loadLiveStats, 5000);
    return () => clearInterval(interval);
  }, [isLive]);

  const totalCount = stats?.total_predictions || 0;
  const p95Latency = stats?.p95_latency_ms || stats?.average_latency_ms || 0;
  const p50Latency = stats?.p50_latency_ms || 0;
  const fastP50 = stats?.fastpath_p50_ms ?? 0;
  const verifyP95 = stats?.verification_p95_ms ?? 0;
  const fastN = stats?.fastpath_n ?? 0;
  const verifyN = stats?.verification_n ?? 0;
  const persistedCount = stats?.persisted_records_total ?? totalCount;
  const legacyExcluded = stats?.excluded_legacy_records ?? 0;
  const cachedExcluded = stats?.cached_predictions_excluded_from_sla ?? 0;
  const slaSampleCount = stats?.sla_eligible_samples ?? 0;
  const hasSlaSamples = slaSampleCount > 0;
  const triggerRatePct = stats?.cascade_trigger_rate ? (stats.cascade_trigger_rate * 100).toFixed(1) : "0.0";
  const avgConfPct = stats?.average_confidence ? Math.round(stats.average_confidence * 100) : 0;
  const apiOk = health?.status === "healthy" || health?.status === "degraded";
  const dbOk = Boolean(health?.database_connected);
  const checkpointEntries = Object.entries(health?.checkpoints || {});

  // Real-time dynamic chart series derived from actual telemetry
  const chartData = [
    { time: "p50 Median", latencyMs: p50Latency, throughput: totalCount },
    { time: "Mean Avg", latencyMs: stats?.average_latency_ms || 0, throughput: totalCount },
    { time: "p95 Peak", latencyMs: p95Latency, throughput: totalCount },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
            <Activity className="h-6 w-6 text-eco-400 animate-pulse" />
            MLOps & System Monitoring
          </h1>
          <p className="text-sm text-slate-400 mt-1">
          Live telemetry from PostgreSQL. Latency SLAs use <strong>pure model inference</strong> only
          (Grad-CAM / DB / CDN excluded). Historical rows saved before this split may still mix E2E time.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border font-semibold ${isLive ? "bg-eco-500/10 text-eco-400 border-eco-500/30" : "bg-slate-800 text-slate-400 border-slate-700"}`}>
            <span className={`h-2 w-2 rounded-full ${isLive ? "bg-eco-400 animate-ping" : "bg-slate-500"}`} />
            {isLive ? "Live Telemetry" : "Paused"}
          </div>
          <Button variant="secondary" size="sm" onClick={() => setIsLive((l) => !l)}>
            {isLive ? "Pause" : "Resume"} Feed
          </Button>
          <Button variant="ghost" size="sm" onClick={loadLiveStats}>
            <RefreshCw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
        <span>Last updated: {lastUpdated.toLocaleTimeString()}</span>
        <span className="text-eco-400">Audit-eligible predictions: n={totalCount} of {persistedCount} persisted</span>
      </div>

      <p className="text-[11px] text-slate-500">
        SLA sample accounting: {stats?.sla_eligible_samples ?? 0} fresh inference record(s) eligible; {cachedExcluded} cache hit(s) excluded from latency percentiles; {legacyExcluded} legacy record(s) excluded from live analytics.
      </p>

      {/* SLA Status Banner — live health + path-split pure inference */}
      <div className="flex flex-wrap gap-2">
        {[
          {
            label: "API Health",
            value: health?.status === "healthy" ? "Operational" : health?.status === "degraded" ? "Degraded" : "Unreachable",
            tone: health?.status === "healthy" ? "ok" : health?.status === "degraded" ? "warn" : "bad",
          },
          {
            label: "FastPath inference p50 (<200ms)",
            value: fastN === 0 ? "n/a (no fast-path samples)" : fastP50 < 200 ? `Met (${fastP50} ms, n=${fastN})` : `Exceeded (${fastP50} ms, n=${fastN})`,
            tone: fastN === 0 ? "warn" : fastP50 < 200 ? "ok" : "bad",
          },
          {
            label: "Verification inference p95 (<2000ms)",
            value: verifyN === 0 ? "n/a (no verification samples)" : verifyP95 < 2000 ? `Met (${verifyP95} ms, n=${verifyN})` : `Exceeded (${verifyP95} ms, n=${verifyN})`,
            tone: verifyN === 0 ? "warn" : verifyP95 < 2000 ? "ok" : "bad",
          },
          {
            label: "PostgreSQL Database",
            value: dbOk ? "Connected (Prisma ping)" : "Disconnected",
            tone: dbOk ? "ok" : "bad",
          },
        ].map((sla) => (
          <div
            key={sla.label}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs ${
              sla.tone === "ok"
                ? "bg-eco-500/5 border-eco-500/20"
                : sla.tone === "warn"
                ? "bg-amber-500/10 border-amber-500/30"
                : "bg-red-500/10 border-red-500/30"
            }`}
          >
            {sla.tone === "ok" ? (
              <CheckCircle2 className="h-3.5 w-3.5 text-eco-400 flex-shrink-0" />
            ) : (
              <ShieldAlert className={`h-3.5 w-3.5 flex-shrink-0 ${sla.tone === "warn" ? "text-amber-400" : "text-red-400"}`} />
            )}
            <span className="text-slate-400">{sla.label}:</span>
            <span className={`font-semibold ${
              sla.tone === "ok" ? "text-eco-300" : sla.tone === "warn" ? "text-amber-300" : "text-red-300"
            }`}>{sla.value}</span>
          </div>
        ))}
      </div>

      {/* KPI Cards — Wired directly to live PostgreSQL telemetry */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Inference Latency p95"
          value={hasSlaSamples ? `${p95Latency} ms` : "N/A"}
          sublabel={hasSlaSamples ? `Median p50: ${p50Latency} ms (pure inference)` : "No fresh inference samples"}
          icon={<Zap className="h-4 w-4" />}
          accent="text-eco-400"
          trend="stable"
        />
        <KpiCard
          label="Mean Avg Latency"
          value={hasSlaSamples ? `${stats?.average_latency_ms || 0} ms` : "N/A"}
          sublabel={hasSlaSamples ? `Pure inference across n=${slaSampleCount}` : "No fresh inference samples"}
          icon={<Server className="h-4 w-4" />}
          accent="text-blue-400"
          trend="stable"
        />
        <KpiCard
          label="Avg Confidence"
          value={`${avgConfPct}%`}
          sublabel="Softmax unrounded precision"
          icon={<CheckCircle2 className="h-4 w-4" />}
          accent="text-eco-400"
          trend="stable"
        />
        <KpiCard
          label="Cascade Trigger Rate"
          value={`${triggerRatePct}%`}
          sublabel="Confidence < 90% verification"
          icon={<ShieldAlert className="h-4 w-4" />}
          accent="text-amber-400"
          trend="stable"
        />
      </div>

      {/* Latency & Cache Hits Area Chart */}
      <Card glow className="bg-slate-900/90 border-slate-800">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm font-semibold text-slate-200">
                Inference Latency Distribution (p50 / Mean / p95)
              </CardTitle>
              <CardDescription>
                Pure-inference percentiles from fresh, audit-eligible telemetry; cache hits are excluded.
              </CardDescription>
            </div>
            <Badge variant="success">Live Database Stream</Badge>
          </div>
        </CardHeader>

        <div className="h-72 w-full mt-2">
          {hasSlaSamples ? <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 24, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="latGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
              <XAxis dataKey="time" stroke="#475569" fontSize={11} tick={{ fill: "#94a3b8" }} />
              <YAxis stroke="#475569" fontSize={11} tick={{ fill: "#94a3b8" }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: "11px", color: "#94a3b8", paddingTop: "12px" }}
              />
              <Area
                type="monotone"
                dataKey="latencyMs"
                name="Latency (ms)"
                stroke="#22c55e"
                strokeWidth={2}
                fill="url(#latGrad)"
                dot={{ r: 4, fill: "#22c55e", strokeWidth: 0 }}
                activeDot={{ r: 6 }}
              />
            </AreaChart>
          </ResponsiveContainer> : (
            <div className="h-full flex items-center justify-center text-center text-sm text-slate-500 px-8">
              No fresh, non-cached inference samples are eligible for an SLA latency chart.
            </div>
          )}
        </div>
      </Card>

      {/* Pipeline Model Status Grid */}
      <Card className="bg-slate-900/90 border-slate-800">
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Cpu className="h-4 w-4 text-purple-400" />
            Cascade Pipeline — Runtime Architecture Status
          </CardTitle>
        </CardHeader>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(checkpointEntries.length > 0
            ? checkpointEntries.map(([name, meta]: [string, any]) => ({
                name,
                role: meta.role === "research_only" ? "Research comparator (not in cascade)" : meta.role?.replaceAll("_", " "),
              status: meta.weighted ? "Weighted checkpoint loaded" : meta.is_loaded ? "Architecture only (dummy weights)" : "Not loaded",
              ok: Boolean(meta.weighted && meta.is_loaded),
              }))
            : [
                { name: "MobileNetV3-Large", role: "Active Inference fast path", status: "Health data unavailable", ok: false },
                { name: "DenseNet121", role: "Active Inference verification", status: "Health data unavailable", ok: false },
                { name: "ResNet50", role: "Active Inference verification", status: "Health data unavailable", ok: false },
              ]
          ).map((model) => (
            <div
              key={model.name}
              className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-100">{model.name}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  model.ok
                    ? "bg-eco-500/10 text-eco-400 border-eco-500/30"
                    : "bg-amber-500/10 text-amber-400 border-amber-500/30"
                }`}>
                  {model.status}
                </span>
              </div>
              <div className="text-[11px] text-slate-500">{model.role}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

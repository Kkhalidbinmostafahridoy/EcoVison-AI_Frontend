import React, { useEffect, useState } from "react";
import { getAdminStats } from "@/api/client";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { AdminStats } from "@/types/prediction";
import { ShieldCheck, Activity, Server, Database, Zap, RefreshCw, Download, CheckCircle2 } from "lucide-react";

const CLASS_COLORS: Record<string, string> = {
  Cardboard: "#f59e0b",
  Glass:     "#06b6d4",
  Metal:     "#3b82f6",
  Paper:     "#a855f7",
  Plastic:   "#22c55e",
};

export function AdminOperationsView() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  function loadStats() {
    setIsRefreshing(true);
    getAdminStats()
      .then((data: any) => {
        setStats(data);
        setIsRefreshing(false);
      })
      .catch((e: any) => {
        setError(e.message);
        setIsRefreshing(false);
      });
  }

  useEffect(() => {
    loadStats();
  }, []);

  function handleExportJSON() {
    if (!stats) return;
    const blob = new Blob([JSON.stringify(stats, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ecovision-telemetry-${Date.now()}.json`;
    a.click();
  }

  if (error) {
    return (
      <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
        ⚠️ Failed to load admin telemetry: {error}
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="p-8 text-center text-slate-400 text-xs space-y-2">
        <div className="animate-spin text-2xl">⏳</div>
        <div>Loading admin metrics...</div>
      </div>
    );
  }

  const totalClassCount = Object.values(stats.class_distribution || {}).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-purple-400" />
            Admin Operations & Telemetry
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Production telemetry, class distribution, and system services status.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={loadStats} isLoading={isRefreshing}>
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportJSON}>
            <Download className="h-3.5 w-3.5" /> Export JSON
          </Button>
        </div>
      </div>

      {/* Services Health Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="bg-slate-900/90 border-slate-800 p-3.5 flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-eco-500/10 border border-eco-500/20 flex items-center justify-center text-eco-400">
            <Server className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-400 font-semibold">FastAPI Backend</div>
            <div className="text-xs font-bold text-eco-400 flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" /> Operational
            </div>
          </div>
        </Card>

        <Card className="bg-slate-900/90 border-slate-800 p-3.5 flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            <Zap className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-400 font-semibold">PyTorch ML Inference</div>
            <div className="text-xs font-bold text-eco-400 flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" /> Ready
            </div>
          </div>
        </Card>

        <Card className="bg-slate-900/90 border-slate-800 p-3.5 flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <Database className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-400 font-semibold">PostgreSQL (wastelens)</div>
            <div className="text-xs font-bold text-eco-400 flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" /> Prisma Connected
            </div>
          </div>
        </Card>

        <Card className="bg-slate-900/90 border-slate-800 p-3.5 flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-400 font-semibold">pHash Cache</div>
            <div className="text-xs font-bold text-eco-400 flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" /> Active
            </div>
          </div>
        </Card>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-slate-900 border-slate-800 p-4">
          <div className="text-xs font-semibold text-slate-400 uppercase">Total Predictions</div>
          <div className="text-2xl font-bold text-slate-100 mt-1">{stats.total_predictions}</div>
        </Card>

        <Card className="bg-slate-900 border-slate-800 p-4">
          <div className="text-xs font-semibold text-slate-400 uppercase">Avg Confidence</div>
          <div className="text-2xl font-bold text-eco-400 mt-1">
            {Math.round((stats.average_confidence ?? 0) * 100)}%
          </div>
        </Card>

        <Card className="bg-slate-900 border-slate-800 p-4">
          <div className="text-xs font-semibold text-slate-400 uppercase">Cascade Trigger Rate</div>
          <div className="text-2xl font-bold text-amber-400 mt-1">
            {Math.round((stats.cascade_trigger_rate ?? 0) * 100)}%
          </div>
        </Card>

        <Card className="bg-slate-900 border-slate-800 p-4">
          <div className="text-xs font-semibold text-slate-400 uppercase">Avg Latency</div>
          <div className="text-2xl font-bold text-slate-100 mt-1">
            {stats.average_latency_ms} ms
          </div>
        </Card>
      </div>

      {/* Distribution Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card glow className="bg-slate-900/90 border-slate-800">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-slate-200">
              Waste Category Breakdown
            </CardTitle>
          </CardHeader>
          <div className="space-y-3">
            {Object.entries(stats.class_distribution || {}).map(([cls, count]) => {
              const pct = totalClassCount > 0 ? Math.round((count / totalClassCount) * 100) : 0;
              const color = CLASS_COLORS[cls] || "var(--text-secondary)";
              return (
                <div key={cls} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-200">{cls}</span>
                    <span className="text-slate-400 font-mono">{count} ({pct}%)</span>
                  </div>
                  <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, backgroundColor: color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card glow className="bg-slate-900/90 border-slate-800">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-slate-200">
              Client Domain Distribution
            </CardTitle>
          </CardHeader>
          <div className="space-y-3">
            {Object.entries(stats.domain_breakdown || {}).map(([dom, count]) => (
              <div key={dom} className="flex items-center justify-between p-3 bg-slate-950 rounded-lg border border-slate-800 text-xs">
                <span className="font-semibold text-slate-200 capitalize">{dom} Domain</span>
                <Badge variant="neutral" className="font-mono">{count} samples</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

import React, { useEffect, useState } from "react";
import { getHistory } from "@/api/client";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PredictionHistoryItem } from "@/types/prediction";
import { Search, Filter, History, Eye, X, Calendar, Zap, ShieldAlert } from "lucide-react";

const CLASS_COLORS: Record<string, string> = {
  Cardboard: "#f59e0b",
  Glass:     "#06b6d4",
  Metal:     "#3b82f6",
  Paper:     "#a855f7",
  Plastic:   "#22c55e",
};

interface HistoryViewDetailedProps {
  refreshKey?: number;
  initialSearchQuery?: string;
}

export function HistoryViewDetailed({ refreshKey, initialSearchQuery = "" }: HistoryViewDetailedProps) {
  const [items, setItems] = useState<PredictionHistoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [filterPath, setFilterPath] = useState<"all" | "fast" | "cascade" | "high" | "low">("all");
  const [selectedItem, setSelectedItem] = useState<PredictionHistoryItem | null>(null);

  useEffect(() => {
    getHistory(50)
      .then((data: any) => setItems(data))
      .catch((e: any) => setError(e.message));
  }, [refreshKey]);

  useEffect(() => {
    setSearchQuery(initialSearchQuery);
  }, [initialSearchQuery]);

  // Filter items
  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.predicted_class?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.id?.toLowerCase().includes(searchQuery.toLowerCase());

    const pct = Math.round((item.confidence ?? 0) * 100);

    if (filterPath === "fast") return matchesSearch && !item.cascade_triggered;
    if (filterPath === "cascade") return matchesSearch && item.cascade_triggered;
    if (filterPath === "high") return matchesSearch && pct >= 90;
    if (filterPath === "low") return matchesSearch && pct < 90;

    return matchesSearch;
  });

  return (
    <div className="space-y-4">
      {/* Search & Filter Toolbar */}
      <Card glow className="bg-slate-900/90 border-slate-800 p-4 space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Search box & Refresh */}
          <div className="relative w-full sm:w-72 flex items-center gap-2">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search by category or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-eco-500"
              />
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={() => {
                getHistory(50)
                  .then((data: any) => setItems(data))
                  .catch((e: any) => setError(e.message));
              }}
              title="Force refresh history"
              className="h-8 w-8 flex-shrink-0"
            >
              <History className="h-4 w-4" />
            </Button>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
            <button
              onClick={() => setFilterPath("all")}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
                filterPath === "all"
                  ? "bg-eco-500/20 text-eco-400 border border-eco-500/30"
                  : "bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200"
              }`}
            >
              All ({items.length})
            </button>
            <button
              onClick={() => setFilterPath("fast")}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
                filterPath === "fast"
                  ? "bg-eco-500/20 text-eco-400 border border-eco-500/30"
                  : "bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200"
              }`}
            >
              ⚡ Fast Path
            </button>
            <button
              onClick={() => setFilterPath("cascade")}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
                filterPath === "cascade"
                  ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                  : "bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200"
              }`}
            >
              🛡️ Cascade
            </button>
            <button
              onClick={() => setFilterPath("high")}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
                filterPath === "high"
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                  : "bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200"
              }`}
            >
              ≥90% High
            </button>
          </div>
        </div>
      </Card>

      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-xs text-red-400">
          ⚠️ {error}
        </div>
      )}

      {/* History Table */}
      <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-900/90 shadow-xl">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
            <tr>
              <th className="p-3.5">Timestamp</th>
              <th className="p-3.5">Predicted Class</th>
              <th className="p-3.5">Confidence</th>
              <th className="p-3.5">Inference Path</th>
              <th className="p-3.5">Domain</th>
              <th className="p-3.5">Source</th>
              <th className="p-3.5 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-300">
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-500">
                  No prediction records match the selected filter.
                </td>
              </tr>
            ) : (
              filteredItems.map((item, idx) => {
                const pct = Math.round((item.confidence ?? 0) * 100);
                const color = CLASS_COLORS[item.predicted_class] || "var(--text-primary)";
                return (
                  <tr
                    key={item.id || idx}
                    onClick={() => setSelectedItem(item)}
                    className="hover:bg-slate-800/50 cursor-pointer transition-colors"
                  >
                    <td className="p-3.5 font-mono text-[11px] text-slate-400">
                      {new Date(item.created_at).toLocaleString()}
                    </td>
                    <td className="p-3.5 font-bold" style={{ color }}>
                      {item.predicted_class}
                    </td>
                    <td className="p-3.5 font-semibold">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-mono border ${
                          pct >= 90
                            ? "bg-eco-500/10 text-eco-400 border-eco-500/30"
                            : pct >= 70
                            ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                            : "bg-red-500/10 text-red-400 border-red-500/30"
                        }`}
                      >
                        {pct}%
                      </span>
                    </td>
                    <td className="p-3.5">
                      <Badge variant={item.model_version === "unknown" ? "neutral" : item.prediction_path === "uncertain" ? "destructive" : item.cascade_triggered ? "warning" : "success"}>
                        {item.model_version === "unknown" ? "◷ Legacy policy record" : item.prediction_path === "uncertain" ? "⚠ Uncertain" : item.prediction_path === "verification-disagreement" ? "⚠ Verification disagreement" : item.cascade_triggered ? "⚡ Verification" : "✅ Fast"}
                      </Badge>
                    </td>
                    <td className="p-3.5 font-mono text-[11px]">
                      {item.source_domain?.toLowerCase() === "bangladesh" ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800/40 font-sans font-medium text-[11px]">
                          🇧🇩 Bangladesh
                        </span>
                      ) : item.source_domain?.toLowerCase() === "international" ? (
                        <span className="inline-flex items-center gap-1 text-blue-400 bg-blue-950/40 px-2 py-0.5 rounded border border-blue-800/40 font-sans font-medium text-[11px]">
                          🌐 International
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800 font-sans font-medium text-[11px]">
                          Unknown
                        </span>
                      )}
                    </td>
                    <td className="p-3.5 font-mono text-[11px] text-slate-400">
                      {item.source ?? "API"}
                    </td>
                    <td className="p-3.5 text-right">
                      <Button variant="ghost" size="sm">
                        <Eye className="h-3.5 w-3.5" /> View
                      </Button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* History Detail Inspector Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 p-6 rounded-2xl max-w-lg w-full shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <History className="h-5 w-5 text-eco-400" />
                <span className="font-bold text-slate-100 text-base">Prediction Audit Record</span>
              </div>
              <button
                onClick={() => setSelectedItem(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Record ID</span>
                <span className="font-mono text-slate-200">{selectedItem.id}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Timestamp</span>
                <span className="font-mono text-slate-200">{new Date(selectedItem.created_at).toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Predicted Category</span>
                <span className="font-bold text-eco-400 text-sm">{selectedItem.predicted_class}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Confidence Score</span>
                <span className="font-mono font-bold text-slate-100">
                  {Math.round((selectedItem.confidence ?? 0) * 100)}%
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Cascade Execution</span>
                <span>{selectedItem.cascade_triggered ? "Multi-Model Ensemble" : "Single Pass Fast Path"}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Recorded Source</span>
                <span className="font-mono text-slate-200">{selectedItem.source ?? "Not recorded"}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Model Version</span>
                <span className="font-mono text-slate-200">{selectedItem.model_version ?? "Not recorded"}</span>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button variant="secondary" size="sm" onClick={() => setSelectedItem(null)}>
                Close Record
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

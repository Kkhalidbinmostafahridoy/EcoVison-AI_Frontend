import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { XAIStats } from "@/types/prediction";
import { Eye, Layers, Image as ImageIcon, Sparkles, Target, CheckCircle2, ShieldCheck } from "lucide-react";

interface GradCAMViewerProps {
  originalImageB64?: string | null;
  heatmapB64?: string | null;
  predictedClass: string;
  explanationText?: string | null;
  xaiStats?: XAIStats | null;
}

export function GradCAMViewer({
  originalImageB64,
  heatmapB64,
  predictedClass,
  explanationText,
  xaiStats,
}: GradCAMViewerProps) {
  const [viewMode, setViewMode] = useState<"heatmap" | "original">("heatmap");

  return (
    <Card glow className="bg-slate-900/90 border-slate-800 space-y-4">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1">
        <div>
          <CardTitle className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Eye className="h-4 w-4 text-eco-400" />
            Quantitative Explainable AI (Grad-CAM XAI)
          </CardTitle>
          <CardDescription>
            Dynamic activation gradients & deletion-test faithfulness scores computed from MobileNetV3-Large.
          </CardDescription>
        </div>

        {/* View mode toggle controls */}
        {heatmapB64 && (
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
            <button
              onClick={() => setViewMode("heatmap")}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-all ${
                viewMode === "heatmap"
                  ? "bg-eco-500/20 text-eco-400 border border-eco-500/30"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Layers className="h-3 w-3 inline mr-1" /> Heatmap
            </button>
            <button
              onClick={() => setViewMode("original")}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-all ${
                viewMode === "original"
                  ? "bg-eco-500/20 text-eco-400 border border-eco-500/30"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <ImageIcon className="h-3 w-3 inline mr-1" /> Original
            </button>
          </div>
        )}
      </CardHeader>

      {/* Main Image Display Box */}
      <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950 flex items-center justify-center min-h-[220px]">
        {heatmapB64 ? (
          <div className="relative w-full aspect-video max-h-[300px] flex items-center justify-center overflow-hidden">
            {viewMode === "heatmap" && (
              <img
                src={heatmapB64}
                alt={`Grad-CAM heatmap overlay for ${predictedClass}`}
                className="w-full h-full object-contain transition-opacity duration-300"
              />
            )}
            {viewMode === "original" && originalImageB64 && (
              <img
                src={originalImageB64}
                alt={`Original upload for ${predictedClass}`}
                className="w-full h-full object-contain transition-opacity duration-300"
              />
            )}
          </div>
        ) : (
          <div className="p-8 text-center text-xs text-slate-400 space-y-2">
            <div className="text-2xl">🧠</div>
            <div className="font-semibold text-slate-300">Quantitative Grad-CAM unavailable</div>
            <div>
              No heatmap was generated for this run. Metrics are omitted rather than replaced with placeholder numbers.
            </div>
          </div>
        )}
      </div>

      {/* Dynamic Image-Specific Explanation Banner */}
      <div className="p-3 bg-slate-950/80 border border-slate-800/80 rounded-xl space-y-2">
        <p className="text-xs text-slate-200 leading-relaxed font-medium">
          💡 {explanationText || `Grad-CAM visualizes class activation mapping for category '${predictedClass}'.`}
        </p>

        {/* Quantitative XAI Stats Badges */}
        {xaiStats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-800/60 text-[11px]">
            <div className="p-2 bg-slate-900 rounded-lg border border-slate-800">
              <div className="text-slate-400 font-sans flex items-center gap-1">
                <Target className="h-3 w-3 text-purple-400" /> Focus Region
              </div>
              <div className={`font-bold uppercase tracking-wide mt-0.5 ${xaiStats.region ? "text-purple-300" : "text-slate-500 italic"}`}>
                {xaiStats.region ?? "N/A"}
              </div>
            </div>

            <div className="p-2 bg-slate-900 rounded-lg border border-slate-800">
              <div className="text-slate-400 font-sans flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-eco-400" /> Frame Coverage
              </div>
              <div className={`font-bold mt-0.5 ${xaiStats.coverage_percent != null ? "text-eco-300" : "text-slate-500 italic"}`}>
                {xaiStats.coverage_percent != null ? `${xaiStats.coverage_percent}%` : "N/A"}
              </div>
            </div>

            <div className="p-2 bg-slate-900 rounded-lg border border-slate-800">
              <div className="text-slate-400 font-sans flex items-center gap-1">
                <Layers className="h-3 w-3 text-amber-400" /> Raw Peak Mag
              </div>
              <div className={`font-bold mt-0.5 font-mono ${xaiStats.raw_peak_activation != null ? "text-amber-300" : "text-slate-500 italic"}`}>
                {xaiStats.raw_peak_activation ?? "N/A"}
              </div>
            </div>

            <div className="p-2 bg-slate-900 rounded-lg border border-slate-800">
              <div className="text-slate-400 font-sans flex items-center gap-1">
                <ShieldCheck className="h-3 w-3 text-emerald-400" /> Faithfulness AUC
              </div>
              <div className="font-bold text-emerald-300 mt-0.5 font-mono">
                {xaiStats.deletion_auc == null ? "N/A" : Number(xaiStats.deletion_auc).toFixed(4)}
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

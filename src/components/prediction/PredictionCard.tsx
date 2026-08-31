import React from "react";
import { NormalisedPredictionResult } from "@/types/prediction";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Zap, ShieldAlert, Cpu, CheckCircle2 } from "lucide-react";

interface PredictionCardProps {
  result: NormalisedPredictionResult;
}

export function PredictionCard({ result }: PredictionCardProps) {
  const confidencePct = Math.round((result.confidence ?? 0) * 100);
  const isCascade = result.cascade_triggered;
  // "Uncertain" is an explicit backend confidence-gate decision. A completed
  // verification may also have low final confidence, but it is not an
  // unsupported-object result and must retain its actual prediction path.
  const isUncertain = result.predicted_class === "Uncertain" || result.inference_path === "uncertain";
  const hasLowFinalConfidence = !isUncertain && confidencePct < 65;
  const isDisagreement = (result as any).inference_path === "verification-disagreement";
  const formatMs = (value: unknown) =>
    typeof value === "number" && Number.isFinite(value) ? `${value} ms` : "N/A";

  // Circular gauge calculations
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (confidencePct / 100) * circumference;

  const getGaugeColor = (pct: number) => {
    if (pct >= 90) return "#22c55e"; // Green
    if (pct >= 70) return "#f59e0b"; // Amber
    return "#ef4444"; // Red
  };

  const gaugeColor = getGaugeColor(confidencePct);

  return (
    <Card glow className="border-eco-500/20 bg-slate-900/90">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        
        {/* Left: Category Icon & Title */}
        <div className="flex items-center gap-5">
          <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-2xl bg-slate-800/80 border border-slate-700/60 shadow-lg">
            <span className="text-4xl" role="img" aria-label={result.predicted_class}>
              {result.predicted_class === "Plastic" && "🟡"}
              {result.predicted_class === "Glass" && "🟢"}
              {result.predicted_class === "Metal" && "🔵"}
              {result.predicted_class === "Paper" && "📄"}
              {result.predicted_class === "Cardboard" && "📦"}
              {!["Plastic", "Glass", "Metal", "Paper", "Cardboard"].includes(result.predicted_class) && "♻️"}
            </span>
          </div>

          <div className="space-y-1 text-center sm:text-left">
            <div className="flex items-center gap-2 justify-center sm:justify-start">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {isUncertain ? "Low Confidence Detection" : "AI Target Category"}
              </span>
              {isUncertain ? (
                <Badge variant="destructive">
                  <ShieldAlert className="h-3 w-3" /> Low Confidence — Review Recommended
                </Badge>
              ) : hasLowFinalConfidence ? (
                <Badge variant="warning">
                  <ShieldAlert className="h-3 w-3" /> Low Final Confidence — Review Recommended
                </Badge>
              ) : isDisagreement ? (
                <Badge variant="warning">
                  <ShieldAlert className="h-3 w-3" /> Verification Disagreement
                </Badge>
              ) : isCascade ? (
                <Badge variant="warning">
                  <ShieldAlert className="h-3 w-3" /> Verification Path
                </Badge>
              ) : (
                <Badge variant="success">
                  <Zap className="h-3 w-3" /> Fast Path
                </Badge>
              )}
            </div>

            <h2 className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${isUncertain ? "text-amber-400" : "text-white"}`}>
              {isUncertain
                ? "⚠️ Unsupported / Unknown Object"
                : result.predicted_class}
            </h2>
            {isUncertain && (
              <p className="text-xs text-amber-300/70 mt-1">
                The system is trained for five waste categories. Confidence too low to classify.
              </p>
            )}
            {hasLowFinalConfidence && (
              <p className="text-xs text-amber-300/70 mt-1">
                Verification completed, but final ensemble confidence is low; manual review is recommended.
              </p>
            )}

            <div className="text-xs text-slate-400 flex flex-wrap items-center gap-2 justify-center sm:justify-start">
              <span title="Pure GPU/CPU model inference time">Inference Latency: <strong className="text-slate-200">{result.inference_time_ms} ms</strong></span>
              {result.latency_breakdown && (
                <>
                  <span>•</span>
                  <span title="Total backend API response time">E2E Latency: <strong className="text-slate-200">{result.latency_breakdown.total_e2e_ms} ms</strong></span>
                </>
              )}
              <span>•</span>
              <span>Source: <strong className="text-slate-200">{result.source ?? "Not recorded"}</strong></span>
              <span>•</span>
              <span>Model Version: <strong className="text-slate-200">{result.model_version || "Not recorded"}</strong></span>
              {result.checkpoint_hash && (
                <>
                  <span>•</span>
                  <span title="Stored SHA-256 checkpoint identity">Checkpoint: <strong className="text-slate-200">{result.checkpoint_hash.slice(0, 12)}…</strong></span>
                </>
              )}
              {result.dataset_provenance?.is_dataset_image && (
                <>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1 text-purple-300 bg-purple-950/40 px-2 py-0.5 rounded border border-purple-800/40">
                    📂 {result.dataset_provenance.dataset_split} ({result.dataset_provenance.origin_country})
                  </span>
                </>
              )}
              {result.image_url && (
                <>
                  <span>•</span>
                  <a
                    href={result.image_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sky-300 bg-sky-950/40 px-2 py-0.5 rounded border border-sky-800/40 hover:text-sky-100 hover:bg-sky-900/50 transition-colors"
                  >
                    ☁️ Saved to Cloud
                  </a>
                </>
              )}
            </div>

          </div>
        </div>

        {/* Right: SVG Circular Confidence Dial */}
        <div className="flex items-center gap-4 bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
          <div className="relative flex items-center justify-center">
            <svg className="h-24 w-24 -rotate-90 transform" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r={radius}
                className="text-slate-800"
                strokeWidth="8"
                stroke="currentColor"
                fill="transparent"
              />
              <circle
                cx="50"
                cy="50"
                r={radius}
                stroke={gaugeColor}
                strokeWidth="8"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-xl font-bold text-white tracking-tight">{confidencePct}%</span>
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Confidence</span>
            </div>
          </div>

          <div className="space-y-1 max-w-[140px] text-xs">
            <div className="font-semibold text-slate-200 flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-eco-400" />
              {confidencePct >= 90 ? "High Certainty" : confidencePct >= 70 ? "Moderate" : "Low Certainty"}
            </div>
            <p className="text-[11px] text-slate-400 leading-tight">
              {isCascade
                ? `Ensemble verified across ${result.models_used.length} model checkpoints.`
                : "Fast single-pass prediction (confidence ≥ 90%)."}
            </p>
          </div>
        </div>
      </div>

      {/* Model Breakdown Expandable Section for Verification Path */}
      {isCascade && (
        <div className="mt-6 pt-4 border-t border-slate-800/80">
          <div className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-2">
            <Cpu className="h-4 w-4 text-amber-400" />
            Verification Path Ensemble Breakdown
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            {result.models_used.map((modelName) => (
              <div key={modelName} className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800 flex justify-between items-center">
                <span className="text-slate-400 font-mono">{modelName}</span>
                <Badge variant="neutral" className="text-[10px]">Active</Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Latency Breakdown Section */}
      {result.latency_breakdown && (
        <div className="mt-4 pt-4 border-t border-slate-800/80">
          <div className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-3">
            <Zap className="h-4 w-4 text-sky-400" />
            End-to-End Latency Breakdown ({formatMs(result.latency_breakdown.total_e2e_ms)})
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs">
            <div className="bg-slate-950/80 p-2 rounded-lg border border-slate-800 text-center flex flex-col justify-center">
              <div className="text-slate-500 mb-1 text-[10px] uppercase tracking-wider font-semibold">Preprocess</div>
              <div className="text-slate-300 font-mono">{formatMs(result.latency_breakdown.preprocessing_ms)}</div>
            </div>
            <div className="bg-eco-950/20 p-2 rounded-lg border border-eco-900/50 text-center flex flex-col justify-center shadow-[inset_0_0_10px_rgba(34,197,94,0.05)]">
              <div className="text-eco-500/70 mb-1 text-[10px] uppercase tracking-wider font-semibold">Inference</div>
              <div className="text-eco-400 font-mono font-bold text-sm">{formatMs(result.latency_breakdown.model_inference_ms)}</div>
            </div>
            <div className="bg-slate-950/80 p-2 rounded-lg border border-slate-800 text-center flex flex-col justify-center">
              <div className="text-slate-500 mb-1 text-[10px] uppercase tracking-wider font-semibold">Grad-CAM</div>
              <div className="text-purple-400 font-mono">{formatMs(result.latency_breakdown.xai_gradcam_ms)}</div>
            </div>
            <div className="bg-slate-950/80 p-2 rounded-lg border border-slate-800 text-center flex flex-col justify-center">
              <div className="text-slate-500 mb-1 text-[10px] uppercase tracking-wider font-semibold">Cloud upload</div>
              <div className="text-sky-400 font-mono">{result.image_url ? formatMs(result.latency_breakdown.cloud_upload_ms) : "Not used"}</div>
            </div>
            <div className="bg-slate-950/80 p-2 rounded-lg border border-slate-800 text-center flex flex-col justify-center">
              <div className="text-slate-500 mb-1 text-[10px] uppercase tracking-wider font-semibold">DB Write</div>
              <div className="text-amber-400 font-mono">{formatMs(result.latency_breakdown.db_write_ms)}</div>
            </div>
            <div className="bg-slate-950/80 p-2 rounded-lg border border-slate-800 text-center flex flex-col justify-center">
              <div className="text-slate-500 mb-1 text-[10px] uppercase tracking-wider font-semibold">Other</div>
              <div className="text-slate-300 font-mono">{formatMs(result.latency_breakdown.other_overhead_ms)}</div>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}

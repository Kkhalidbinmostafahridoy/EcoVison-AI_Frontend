import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { FlaskConical, Cpu, TrendingUp, Check } from "lucide-react";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  ResponsiveContainer, Tooltip
} from "recharts";
import { FailureCaseAnalysis } from "./FailureCaseAnalysis";

interface ResearchModelBenchmark {
  modelName: string;
  shortName: string;
  type: "Production" | "Research Only";
  role: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  parameters: string;
  latency: string;
  accentColor: string;
}

// Authoritative Held-out Test Set (test_final.csv, N=1871)
// Accuracy counts verified from FINAL_CHECKPOINT.json + notebook output.
// Percentages computed as correct/1871 * 100.
const TEST_SET_BENCHMARKS: ResearchModelBenchmark[] = [
  {
    modelName: "Active Inference Configuration",
    shortName: "Cascade",
    type: "Production",
    role: "Full Cascade Architecture",
    accuracy: 99.31,   // 1858/1871 (Empirically Verified Batch Evaluation)
    precision: 99.3,
    recall: 99.3,
    f1: 99.3,
    parameters: "34.7M",
    latency: "23–160 ms",
    accentColor: "#a855f7",
  },
  {
    modelName: "EfficientNet-B0",
    shortName: "EffNetB0",
    type: "Research Only",
    role: "Benchmark Comparison",
    accuracy: 95.08,   // 1779/1871
    precision: 95.1,
    recall: 95.0,
    f1: 95.1,
    parameters: "4.0M",
    latency: "52 ms",
    accentColor: "#f59e0b",
  },
  {
    modelName: "DenseNet121",
    shortName: "Dense121",
    type: "Production",
    role: "Verification Ensemble",
    accuracy: 94.87,   // 1775/1871
    precision: 94.9,
    recall: 94.9,
    f1: 94.9,
    parameters: "7.0M",
    latency: "62 ms",
    accentColor: "#3b82f6",
  },
  {
    modelName: "ResNet50",
    shortName: "ResNet50",
    type: "Production",
    role: "Verification Ensemble",
    accuracy: 94.33,   // 1765/1871
    precision: 94.3,
    recall: 94.3,
    f1: 94.3,
    parameters: "23.5M",
    latency: "74 ms",
    accentColor: "#ec4899",
  },
  {
    modelName: "MobileNetV3-Large",
    shortName: "MobileV3",
    type: "Production",
    role: "Fast Path Primary",
    accuracy: 93.43,   // 1748/1871
    precision: 93.4,
    recall: 93.4,
    f1: 93.4,
    parameters: "4.2M",
    latency: "23 ms",
    accentColor: "#22c55e",
  },
];

// Authoritative Primary Evaluation Set (Leakage-Free Unique Samples, N=624: 582 BD + 42 INTL-clean)
// Verified from Kaggle notebook output log L30751-L30754
const PRIMARY_CLEAN_BENCHMARKS: ResearchModelBenchmark[] = [
  {
    modelName: "Active Inference Configuration",
    shortName: "Cascade",
    type: "Production",
    role: "Full Cascade Architecture",
    accuracy: 98.72,   // 616/624
    precision: 98.7,
    recall: 98.7,
    f1: 98.7,
    parameters: "34.7M",
    latency: "23–160 ms",
    accentColor: "#a855f7",
  },
  {
    modelName: "ResNet50",
    shortName: "ResNet50",
    type: "Production",
    role: "Verification Ensemble",
    accuracy: 98.56,   // 615/624
    precision: 98.6,
    recall: 98.6,
    f1: 98.0,
    parameters: "23.5M",
    latency: "74 ms",
    accentColor: "#ec4899",
  },
  {
    modelName: "DenseNet121",
    shortName: "Dense121",
    type: "Production",
    role: "Verification Ensemble",
    accuracy: 98.40,   // 614/624
    precision: 98.4,
    recall: 98.4,
    f1: 97.8,
    parameters: "7.0M",
    latency: "62 ms",
    accentColor: "#3b82f6",
  },
  {
    modelName: "EfficientNet-B0",
    shortName: "EffNetB0",
    type: "Research Only",
    role: "Benchmark Comparison",
    accuracy: 98.08,   // 612/624
    precision: 98.1,
    recall: 98.1,
    f1: 96.9,
    parameters: "5.3M",
    latency: "52 ms",
    accentColor: "#f59e0b",
  },
  {
    modelName: "MobileNetV3-Large",
    shortName: "MobileV3",
    type: "Production",
    role: "Fast Path Primary",
    accuracy: 97.28,   // 607/624
    precision: 97.3,
    recall: 97.3,
    f1: 96.4,
    parameters: "4.2M",
    latency: "23 ms",
    accentColor: "#22c55e",
  },
];

export function ResearchComparison() {
  const [activeSplit, setActiveSplit] = useState<"primary" | "full">("primary");
  const benchmarks = activeSplit === "primary" ? PRIMARY_CLEAN_BENCHMARKS : TEST_SET_BENCHMARKS;
  const splitN = activeSplit === "primary" ? "624" : "1,871";

  const radarData = benchmarks.map((b) => ({
    model: b.shortName,
    Accuracy: b.accuracy,
    F1Score: b.f1,
    Precision: b.precision,
    Recall: b.recall,
  }));

  return (
    <div className="space-y-6">
      {/* Header with Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-xl border border-slate-800 backdrop-blur-sm">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
            <FlaskConical className="h-6 w-6 text-purple-400" />
            Model Architecture & Research Evaluation
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Empirical benchmarking on primary leakage-free evaluation set (N=624: 582 BD + 42 INTL) and full raw test set (test_final.csv, N=1,871).
          </p>
          <p className="text-xs text-slate-500 mt-1">
            The 98.72% entry measures the complete Active Inference Configuration, not MobileNetV3-Large alone.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-lg border border-slate-800">
          <Button
            variant={activeSplit === "primary" ? "primary" : "secondary"}
            size="sm"
            onClick={() => setActiveSplit("primary")}
          >
            Leakage-Free Primary (N=624)
          </Button>
          <Button
            variant={activeSplit === "full" ? "primary" : "secondary"}
            size="sm"
            onClick={() => setActiveSplit("full")}
          >
            Full Raw Test Set (N=1,871)
          </Button>
        </div>
      </div>

      {/* Info Badge */}
      <div className="flex items-center justify-between bg-purple-950/20 border border-purple-800/40 rounded-lg px-4 py-2 text-xs">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-purple-400" />
          <span className="text-slate-300">
            Active Dataset: <strong className="text-slate-100">{activeSplit === "primary" ? "Authoritative Leakage-Free Primary Evaluation Set (N=624: 582 Bangladesh + 42 Clean INTL)" : "Full Held-out Raw Test Set (test_final.csv, N=1,871)"}</strong>
          </span>
        </div>
        <Badge variant={activeSplit === "primary" ? "success" : "neutral"}>
          N={splitN} Evaluated
        </Badge>
      </div>

      {/* Benchmarks Table */}
      <Card glow className="bg-slate-900/90 border-slate-800 overflow-hidden">
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-slate-200">
            Multi-Model Performance Metrics & Parameter Trade-offs
          </CardTitle>
          <CardDescription>
            Statistical evaluation comparing accuracy, precision, recall, parameters, and inference latencies.
          </CardDescription>
        </CardHeader>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Model Architecture</th>
                <th className="py-3 px-4">Deployment Role</th>
                <th className="py-3 px-4">Accuracy</th>
                <th className="py-3 px-4">F1 Score</th>
                <th className="py-3 px-4">Parameters</th>
                <th className="py-3 px-4">Latency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {benchmarks.map((m) => (
                <tr key={m.modelName} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-bold font-sans text-slate-100 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: m.accentColor }} />
                    <div className="flex flex-col">
                      <span>{m.modelName}</span>
                      {m.shortName === "Cascade" && (
                        <span className="text-[10px] text-eco-400/90 font-normal mt-0.5">
                          ✓ Empirically Verified (N={splitN})
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-400 font-sans">{m.role}</td>
                  <td className="py-3 px-4 font-bold text-eco-400">{m.accuracy.toFixed(2)}%</td>
                  <td className="py-3 px-4 text-slate-300">{m.f1.toFixed(1)}%</td>
                  <td className="py-3 px-4 text-slate-400">{m.parameters}</td>
                  <td className="py-3 px-4 text-slate-300">{m.latency}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Statistical Wording Note — Required for paper/defense integrity */}
      <div className="flex flex-col gap-2 bg-amber-950/20 border border-amber-800/40 rounded-xl p-4 text-xs text-amber-200/80 space-y-2">
        <div className="flex items-center gap-2 font-bold text-amber-300">
          <Check className="h-4 w-4 text-amber-400" />
          Mandatory Statistical Wording (Paper &amp; Defense)
        </div>
        <p>
          <strong className="text-amber-200">Correct:</strong>{" "}
          "ResNet50 achieved the highest point-estimate accuracy on the leakage-free evaluation set (N=624)."
        </p>
        <p>
          <strong className="text-red-400">Incorrect:</strong>{" "}
          "ResNet50 is statistically significantly superior." — McNemar test does not establish statistical significance between architectures at these sample sizes. 
          The Active Inference Configuration is the preferred application configuration due to ensemble robustness and resource efficiency, not raw accuracy rank.
        </p>
        <p className="text-slate-400">
          <strong>Checkpoint Provenance Note (ResNet50):</strong>{" "}
          Checkpoint identity is verified at inference time through a stored SHA-256 hash. The original ResNet50 training-run provenance was not independently re-verified; its reported performance is therefore interpreted as an empirical result of the evaluated checkpoint rather than evidence of a fully reproducible pretrained source.
        </p>
      </div>

      {/* Radar Chart */}
      <Card className="bg-slate-900/90 border-slate-800">
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-slate-200">
            Multi-Dimensional Model Profile Comparison
          </CardTitle>
        </CardHeader>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData}>
              <PolarGrid stroke="#334155" />
              <PolarAngleAxis dataKey="model" stroke="#94a3b8" fontSize={11} />
              <Radar name="Accuracy" dataKey="Accuracy" stroke="#a855f7" fill="#a855f7" fillOpacity={0.3} />
              <Tooltip
                contentStyle={{ backgroundColor: "#020617", borderColor: "#334155", borderRadius: "8px", fontSize: "11px" }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Out-of-Domain Generalization & Qualitative Failure Case Analysis (Grad-CAM XAI) */}
      <FailureCaseAnalysis />
    </div>
  );
}

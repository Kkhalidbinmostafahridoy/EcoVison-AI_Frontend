import React, { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { AlertCircle, Eye, Sparkles, Layers } from "lucide-react";

interface FailureCaseItem {
  id: string;
  title: string;
  groundTruth: string;
  predictedClass: string;
  confidence: number;
  shiftCategory: "Label Ambiguity" | "Texture-Only Crop" | "Grayscale / Color Loss" | "Optical Ambiguity" | "Brand Text Overlay";
  description: string;
  gradCamInsight: string;
  imageIcon: string;
  accentColor: string;
}

const FAILURE_CASES: FailureCaseItem[] = [
  {
    id: "case-1",
    title: "Image 5 (5_g.webp) — Mislabeled Ground Truth Flat-Lay",
    groundTruth: "Glass (Dataset Label Error)",
    predictedClass: "Plastic",
    confidence: 91.4,
    shiftCategory: "Label Ambiguity",
    description: "Yellow flat-lay containing plastic bottles, bubble wrap, and trays labelled as Glass in metadata.",
    gradCamInsight: "Grad-CAM highlights reflections and bottle-like contours. This curated example is flagged for label-review discussion; it is not evidence that the model is universally correct.",
    imageIcon: "🟡",
    accentColor: "#ef4444",
  },
  {
    id: "case-2",
    title: "Images 1, 2, 3 — Texture-Only Close-up Crops",
    groundTruth: "Cardboard",
    predictedClass: "Paper",
    confidence: 68.2,
    shiftCategory: "Texture-Only Crop",
    description: "Ultra close-up texture swatches lacking macro object shape context (boxes or sheets).",
    gradCamInsight: "Grad-CAM activates on micro-fiber textures without boundary contours. Lacking geometric shape cues, model classifies material based on cellulose micro-patterns.",
    imageIcon: "📄",
    accentColor: "#f59e0b",
  },
  {
    id: "case-3",
    title: "Image 8 — Grayscale / Color-Cue Loss",
    groundTruth: "Glass",
    predictedClass: "Plastic",
    confidence: 74.5,
    shiftCategory: "Grayscale / Color Loss",
    description: "Black-and-white monochrome image of a glass container.",
    gradCamInsight: "Grad-CAM heatmap highlights specular highlight boundaries. Removal of chrominance cues strips transparency color signals, causing reliance on edge reflections.",
    imageIcon: "🟢",
    accentColor: "#06b6d4",
  },
  {
    id: "case-4",
    title: "Image 6 — Optical Reflection Ambiguity (Beach Bottle)",
    groundTruth: "Plastic",
    predictedClass: "Glass",
    confidence: 82.1,
    shiftCategory: "Optical Ambiguity",
    description: "Wet translucent green plastic bottle on sand with heavy sunlight reflections.",
    gradCamInsight: "Grad-CAM concentrates heavily on glossy highlights and refraction edges. Translucent plastic and glass share identical optical reflection properties.",
    imageIcon: "🟢",
    accentColor: "#22c55e",
  },
  {
    id: "case-5",
    title: "Images 10 & 16 — Brand Logo & Packaging Text Overlays",
    groundTruth: "Paper / Cardboard",
    predictedClass: "Cardboard",
    confidence: 88.7,
    shiftCategory: "Brand Text Overlay",
    description: "Stock studio packaging photos featuring prominent typography and brand logos ('smatterstudio').",
    gradCamInsight: "Grad-CAM shows high gradient density around high-contrast printed letters and crisp studio lighting gradients, shifting focus away from raw material substrate.",
    imageIcon: "📦",
    accentColor: "#a855f7",
  },
];

export function FailureCaseAnalysis() {
  const [selectedCase, setSelectedCase] = useState<FailureCaseItem>(FAILURE_CASES[0]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 backdrop-blur-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-amber-400" />
            Qualitative Failure Case Analysis & Out-of-Domain Generalization (XAI)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Static write-up of previously observed distribution shifts. Cards use curated text, not live inference or live Grad-CAM on the original files.
          </p>
        </div>
        <Badge variant="warning" className="text-xs">
          Static thesis demo — not live Grad-CAM
        </Badge>
      </div>

      {/* Case Selector Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {FAILURE_CASES.map((item) => (
          <button
            key={item.id}
            onClick={() => setSelectedCase(item)}
            className={`p-3 rounded-xl text-left border transition-all flex flex-col justify-between ${
              selectedCase.id === item.id
                ? "bg-slate-800 border-purple-500 shadow-lg shadow-purple-500/10"
                : "bg-slate-900/80 border-slate-800 hover:bg-slate-800/50"
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xl">{item.imageIcon}</span>
                <Badge variant="neutral" className="text-[10px]">
                  {item.shiftCategory}
                </Badge>
              </div>
              <h3 className="text-xs font-bold text-slate-200 line-clamp-2">{item.title}</h3>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-800 flex justify-between text-[10px]">
              <span className="text-slate-400">Pred: <strong className="text-slate-200">{item.predictedClass}</strong></span>
              <span className="text-amber-400 font-mono font-bold">{item.confidence}%</span>
            </div>
          </button>
        ))}
      </div>

      {/* Detailed Inspection Card */}
      <Card glow className="bg-slate-900/90 border-slate-800 p-6 space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">{selectedCase.imageIcon}</span>
              <h3 className="text-lg font-bold text-slate-100">{selectedCase.title}</h3>
            </div>
            <p className="text-xs text-slate-400 mt-1">{selectedCase.description}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="warning" className="px-3 py-1 text-xs">
              Category: {selectedCase.shiftCategory}
            </Badge>
          </div>
        </div>

        {/* Comparison Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Ground Truth vs Prediction Panel */}
          <div className="space-y-4 bg-slate-950 p-4 rounded-xl border border-slate-800">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Layers className="h-4 w-4 text-purple-400" />
              Dataset Label vs AI Inference Result
            </h4>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-slate-400">Ground-Truth Dataset Label:</span>
                <span className="font-bold text-slate-200">{selectedCase.groundTruth}</span>
              </div>

              <div className="flex justify-between p-2.5 rounded-lg bg-purple-950/30 border border-purple-800/40">
                <span className="text-purple-300">AI Model Prediction:</span>
                <span className="font-bold text-purple-200">{selectedCase.predictedClass} ({selectedCase.confidence}%)</span>
              </div>

              <div className="p-3 bg-amber-950/20 border border-amber-800/40 rounded-lg text-amber-300 text-xs">
                <strong>Domain Shift Mechanism:</strong> {selectedCase.description}
              </div>
            </div>
          </div>

          {/* Grad-CAM XAI Insight Panel */}
          <div className="space-y-4 bg-slate-950 p-4 rounded-xl border border-slate-800">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-eco-400" />
              Grad-CAM Visual Feature Activation Insight
            </h4>

            <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 space-y-2 text-xs text-slate-300">
              <div className="font-bold text-eco-400 flex items-center gap-1.5">
                <Eye className="h-4 w-4" />
                Where did the model focus its attention?
              </div>
              <p className="leading-relaxed text-slate-300">{selectedCase.gradCamInsight}</p>
            </div>

            <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800/80 text-[11px] text-slate-400">
              💡 <strong>Academic Rigor Note for Paper/Defense:</strong> Documenting Out-of-Domain (OOD) generalization boundaries demonstrates scientific transparency. Real-world field waste models rely heavily on geometric shape and chrominance context; stylized studio shots or texture crops represent out-of-distribution shifts.
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

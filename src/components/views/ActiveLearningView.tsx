import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import {
  GraduationCap, CheckCircle2, XCircle, AlertCircle,
  Brain, RotateCcw, Inbox, Clock, ChevronRight
} from "lucide-react";

interface CandidateSample {
  id: string;
  predicted_class: string;
  confidence: number;
  domain: string;
  timestamp: string;
  imageEmoji: string;
  suggestedAction: string;
  categoryColor: string;
}

const INITIAL_CANDIDATES: CandidateSample[] = [
  {
    id: "sample-101",
    predicted_class: "Plastic",
    confidence: 0.62,
    domain: "Bangladesh",
    timestamp: "2026-08-30 14:22",
    imageEmoji: "🟡",
    suggestedAction: "Low confidence (62%) — verify PET bottle vs. mixed plastic packaging",
    categoryColor: "#22c55e",
  },
  {
    id: "sample-102",
    predicted_class: "Cardboard",
    confidence: 0.71,
    domain: "International",
    timestamp: "2026-08-30 12:05",
    imageEmoji: "📦",
    suggestedAction: "Crushed packaging texture — confirm corrugated cardboard vs. paperboard label",
    categoryColor: "#f59e0b",
  },
  {
    id: "sample-103",
    predicted_class: "Metal",
    confidence: 0.58,
    domain: "Bangladesh",
    timestamp: "2026-08-29 18:40",
    imageEmoji: "🔵",
    suggestedAction: "Reflective metallic surface — potential Metal/Glass ambiguity",
    categoryColor: "#3b82f6",
  },
  {
    id: "sample-104",
    predicted_class: "Paper",
    confidence: 0.69,
    domain: "International",
    timestamp: "2026-08-29 09:15",
    imageEmoji: "📄",
    suggestedAction: "Mixed newspaper/magazine — verify Paper vs. Cardboard boundary",
    categoryColor: "#a855f7",
  },
];

export function ActiveLearningView() {
  const [candidates, setCandidates] = useState<CandidateSample[]>(INITIAL_CANDIDATES);
  const [reviewedCount, setReviewedCount] = useState(0);
  const [rejectedCount, setRejectedCount] = useState(0);
  const [lastAction, setLastAction] = useState<{ id: string; action: "confirm" | "reject" } | null>(null);

  function handleAction(id: string, action: "confirm" | "reject") {
    setCandidates((prev) => prev.filter((item) => item.id !== id));
    if (action === "confirm") setReviewedCount((c) => c + 1);
    else setRejectedCount((c) => c + 1);
    setLastAction({ id, action });
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-eco-400" />
            Active Learning — Human-in-the-Loop Review
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Review queue is a static UI demo. Confirm/Reject is not persisted and is not loaded from consented predictions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="warning">Demo — not connected to backend</Badge>
          <Badge variant="warning">{candidates.length} Pending</Badge>
          <Button variant="secondary" size="sm" onClick={() => setCandidates(INITIAL_CANDIDATES)}>
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </Button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="bg-slate-900 border-slate-800 p-4">
          <div className="text-[11px] text-slate-400 uppercase font-semibold flex items-center gap-1">
            <Inbox className="h-3.5 w-3.5" /> Pending Review
          </div>
          <div className="text-2xl font-extrabold text-amber-400 mt-1">{candidates.length}</div>
        </Card>
        <Card className="bg-slate-900 border-slate-800 p-4">
          <div className="text-[11px] text-slate-400 uppercase font-semibold flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5" /> Confirmed
          </div>
          <div className="text-2xl font-extrabold text-eco-400 mt-1">{reviewedCount}</div>
        </Card>
        <Card className="bg-slate-900 border-slate-800 p-4">
          <div className="text-[11px] text-slate-400 uppercase font-semibold flex items-center gap-1">
            <XCircle className="h-3.5 w-3.5" /> Rejected
          </div>
          <div className="text-2xl font-extrabold text-red-400 mt-1">{rejectedCount}</div>
        </Card>
        <Card className="bg-slate-900 border-slate-800 p-4">
          <div className="text-[11px] text-slate-400 uppercase font-semibold flex items-center gap-1">
            <Brain className="h-3.5 w-3.5" /> Consent Status
          </div>
          <div className="text-xs font-semibold text-eco-300 mt-2 flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-eco-400" /> Illustrative consent label — no retraining queue
          </div>
        </Card>
      </div>

      {/* Last Action Toast */}
      {lastAction && (
        <div className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border text-xs font-semibold animate-in slide-in-from-top duration-300 ${
          lastAction.action === "confirm"
            ? "bg-eco-500/10 border-eco-500/30 text-eco-400"
            : "bg-red-500/10 border-red-500/30 text-red-400"
        }`}>
          {lastAction.action === "confirm" ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
          Sample {lastAction.id} — {lastAction.action === "confirm" ? "marked confirmed in this demo session only" : "removed from this demo session only"}
        </div>
      )}

      {/* Candidate Cards */}
      {candidates.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {candidates.map((sample) => {
            const pct = Math.round(sample.confidence * 100);
            return (
              <Card key={sample.id} glow className="bg-slate-900/90 border-slate-800 flex flex-col justify-between">
                {/* Sample Image Preview */}
                <div className="relative rounded-xl overflow-hidden bg-slate-950 border border-slate-800/80 h-36 flex items-center justify-center">
                  <div className="text-6xl">{sample.imageEmoji}</div>
                  <div className="absolute top-2 right-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      pct >= 70
                        ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                        : "bg-red-500/10 text-red-400 border-red-500/30"
                    }`}>
                      {pct}% conf.
                    </span>
                  </div>
                  <div className="absolute bottom-2 left-2">
                    <span className="text-[10px] font-mono text-slate-500">{sample.domain}</span>
                  </div>
                </div>

                {/* Metadata */}
                <div className="space-y-2 mt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold" style={{ color: sample.categoryColor }}>
                      {sample.predicted_class}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {sample.timestamp}
                    </span>
                  </div>

                  {/* Confidence Bar */}
                  <div className="space-y-1">
                    <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: pct >= 70 ? "#f59e0b" : "#ef4444",
                        }}
                      />
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono">
                      Confidence gate: {pct}% / 90% threshold
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-400 bg-slate-950/80 p-2.5 rounded-lg border border-slate-800/80 leading-tight flex items-start gap-1.5">
                    <AlertCircle className="h-3.5 w-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
                    {sample.suggestedAction}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-800">
                  <Button
                    variant="primary"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleAction(sample.id, "confirm")}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Confirm
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleAction(sample.id, "reject")}
                  >
                    <XCircle className="h-3.5 w-3.5" /> Reject
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="py-16 text-center border-slate-800 bg-slate-900/80 space-y-3">
          <div className="text-5xl">🎉</div>
          <h3 className="text-lg font-bold text-slate-100">All Samples Reviewed</h3>
          <p className="text-sm text-slate-400 max-w-sm mx-auto">
            No static demo samples remain in this browser session. 
            <span className="text-eco-400 font-semibold"> {reviewedCount} samples</span> were marked confirmed locally; no retraining queue was changed.
          </p>
          <div className="pt-2">
            <Button variant="secondary" size="sm" onClick={() => setCandidates(INITIAL_CANDIDATES)}>
              <RotateCcw className="h-3.5 w-3.5" /> Load More Candidates
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}

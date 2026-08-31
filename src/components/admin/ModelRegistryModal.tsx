import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Boxes, CheckCircle2, RotateCcw, AlertTriangle } from "lucide-react";

interface ModelVersion {
  version: string;
  status: "ACTIVE" | "INACTIVE" | "ROLLED_BACK";
  checkpoint: string;
  accuracy: string;
  f1: string;
  latency: string;
  created: string;
}

const MODEL_VERSIONS: ModelVersion[] = [
  {
    version: "inference-config-v1",
    status: "ACTIVE",
    checkpoint: "mobilenet_v3_large/best.pt + densenet121 + resnet50",
    accuracy: "98.72% (N=624)",
    f1: "0.987",
    latency: "23–160 ms",
    created: "2026-08-15",
  },
  {
    version: "inference-config-v2-rc",
    status: "INACTIVE",
    checkpoint: "mobilenet_v3_large_v2/best.pt",
    accuracy: "Not evaluated",
    f1: "N/A",
    latency: "~23 ms",
    created: "2026-08-28",
  },
  {
    version: "inference-config-v0-legacy",
    status: "ROLLED_BACK",
    checkpoint: "resnet50_only/legacy.pt",
    accuracy: "98.56% (N=624)",
    f1: "0.980",
    latency: "~74 ms",
    created: "2026-07-01",
  },
];

export function ModelRegistryModal() {
  const [selectedVersion, setSelectedVersion] = useState<ModelVersion | null>(null);
  const [activeVersion, setActiveVersion] = useState<string>("inference-config-v1");
  const [showConfirm, setShowConfirm] = useState(false);

  function handleActivate(ver: ModelVersion) {
    setSelectedVersion(ver);
    setShowConfirm(true);
  }

  function confirmActivation() {
    if (selectedVersion) {
      setActiveVersion(selectedVersion.version);
      setShowConfirm(false);
      setSelectedVersion(null);
    }
  }

  return (
    <Card glow className="bg-slate-900/90 border-slate-800 space-y-4">
      <CardHeader>
        <CardTitle className="text-sm font-semibold text-purple-400 flex items-center gap-2">
          <Boxes className="h-4 w-4" /> Model Registry & Deployment Pipeline
          <Badge variant="warning">Demo — not connected to backend</Badge>
        </CardTitle>
        <CardDescription>
          UI prototype only — activate/rollback does not change backend checkpoints or /predict traffic.
        </CardDescription>
      </CardHeader>

      <div className="overflow-x-auto border border-slate-800 rounded-lg">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
            <tr>
              <th className="p-3">Version</th>
              <th className="p-3">Status</th>
              <th className="p-3">Checkpoint</th>
              <th className="p-3">Accuracy</th>
              <th className="p-3">F1 Score</th>
              <th className="p-3">Latency</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80 text-slate-300">
            {MODEL_VERSIONS.map((mv) => {
              const isActive = mv.version === activeVersion;
              return (
                <tr key={mv.version} className="hover:bg-slate-800/40">
                  <td className="p-3 font-mono font-semibold text-slate-100">{mv.version}</td>
                  <td className="p-3">
                    <Badge variant={isActive ? "success" : mv.status === "ROLLED_BACK" ? "destructive" : "neutral"}>
                      {isActive ? "ACTIVE" : mv.status}
                    </Badge>
                  </td>
                  <td className="p-3 font-mono text-[11px] text-slate-400">{mv.checkpoint}</td>
                  <td className="p-3 font-semibold text-eco-400">{mv.accuracy}</td>
                  <td className="p-3">{mv.f1}</td>
                  <td className="p-3">{mv.latency}</td>
                  <td className="p-3 text-right">
                    {!isActive ? (
                      <Button variant="outline" size="sm" onClick={() => handleActivate(mv)}>
                        Activate
                      </Button>
                    ) : (
                      <span className="text-[11px] text-eco-400 font-semibold flex items-center justify-end gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Current
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Confirmation Modal */}
      {showConfirm && selectedVersion && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 p-6 rounded-xl max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-amber-400 font-bold text-base">
              <AlertTriangle className="h-6 w-6" /> Activate Model Version?
            </div>
            <p className="text-xs text-slate-300">
              Are you sure you want to activate <strong className="text-slate-100">{selectedVersion.version}</strong>?
              This only updates the on-screen badge. Production inference stays on the currently loaded checkpoints until a real deploy API exists.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" size="sm" onClick={() => setShowConfirm(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={confirmActivation}>
                Confirm Activation
              </Button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}

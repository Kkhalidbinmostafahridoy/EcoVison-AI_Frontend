import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import {
  Settings, Save, CheckCircle2, Sliders, Link,
  Palette, Code2, RotateCcw
} from "lucide-react";
import { checkHealth } from "@/api/client";
import { DEFAULT_APP_SETTINGS, loadAppSettings, saveAppSettings } from "@/config/appSettings";

export function SettingsView() {
  const initial = loadAppSettings();
  const [apiUrl, setApiUrl] = useState(initial.apiUrl);
  const [confidenceThreshold, setConfidenceThreshold] = useState(initial.confidenceThreshold);
  const [maxFileSize, setMaxFileSize] = useState(initial.maxFileSize);
  const [enableGradCam, setEnableGradCam] = useState(initial.enableGradCam);
  const [enableNotifications, setEnableNotifications] = useState(initial.enableNotifications);
  const [saved, setSaved] = useState(false);
  const [activeSection, setActiveSection] = useState<"api" | "inference" | "display">("api");
  const [connectionStatus, setConnectionStatus] = useState<"unknown" | "ok" | "fail">("unknown");
  const [isTesting, setIsTesting] = useState(false);

  function persist(next = {
    apiUrl,
    confidenceThreshold,
    maxFileSize,
    enableGradCam,
    enableNotifications,
  }) {
    saveAppSettings(next);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    persist();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  function handleReset() {
    const defaults = { ...DEFAULT_APP_SETTINGS };
    setApiUrl(defaults.apiUrl);
    setConfidenceThreshold(defaults.confidenceThreshold);
    setMaxFileSize(defaults.maxFileSize);
    setEnableGradCam(defaults.enableGradCam);
    setEnableNotifications(defaults.enableNotifications);
    persist(defaults);
  }

  async function handleTestConnection() {
    setIsTesting(true);
    persist({ apiUrl, confidenceThreshold, maxFileSize, enableGradCam, enableNotifications });
    try {
      await checkHealth();
      setConnectionStatus("ok");
    } catch {
      setConnectionStatus("fail");
    } finally {
      setIsTesting(false);
    }
  }

  const sections = [
    { id: "api" as const, label: "API Connection", icon: <Link className="h-3.5 w-3.5" /> },
    { id: "inference" as const, label: "Inference Settings", icon: <Sliders className="h-3.5 w-3.5" /> },
    { id: "display" as const, label: "Display & Features", icon: <Palette className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
            <Settings className="h-6 w-6 text-eco-400" />
            System Settings & Platform Preferences
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Configure API endpoints, inference gate thresholds, and UI display options.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={handleReset}>
            <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
          </Button>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-xl p-1">
        {sections.map((s) => (
          <button
            key={s.id}
            onClick={() => setActiveSection(s.id)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all flex-1 justify-center ${
              activeSection === s.id
                ? "bg-eco-500/20 text-eco-400 shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {s.icon} {s.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        {/* ── API Connection Section ── */}
        {activeSection === "api" && (
          <div className="space-y-4">
            <Card glow className="bg-slate-900/90 border-slate-800 space-y-4">
              <CardHeader>
                <CardTitle className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                  <Link className="h-4 w-4 text-eco-400" /> FastAPI Backend Connection
                </CardTitle>
                <CardDescription>
                  Backend service URL for prediction inference and telemetry requests.
                </CardDescription>
              </CardHeader>

              <div className="space-y-1.5 text-xs">
                <label className="block text-slate-300 font-semibold">Endpoint URL</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={apiUrl}
                    onChange={(e) => setApiUrl(e.target.value)}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono text-xs focus:outline-none focus:border-eco-500 transition-colors"
                  />
                  <Button type="button" variant="secondary" size="sm" onClick={handleTestConnection} isLoading={isTesting}>
                    Test
                  </Button>
                </div>
                <p className="text-slate-500">Currently connected to: <span className="font-mono text-eco-400">{apiUrl}</span></p>
              </div>
            </Card>

            <Card className="bg-slate-900/90 border-slate-800 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-slate-200">Connection Status</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {connectionStatus === "unknown" ? "Not tested yet" : "Last checked just now"}
                  </div>
                </div>
                <div className={`flex items-center gap-2 text-xs font-semibold ${
                  connectionStatus === "fail" ? "text-red-400" : "text-eco-400"
                }`}>
                  <span className={`h-2 w-2 rounded-full ${connectionStatus === "fail" ? "bg-red-400" : "bg-eco-400"}`} />
                  {connectionStatus === "ok"
                    ? "Backend Reachable"
                    : connectionStatus === "fail"
                      ? "Unreachable"
                      : "Unknown"}
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* ── Inference Settings Section ── */}
        {activeSection === "inference" && (
          <div className="space-y-4">
            <Card glow className="bg-slate-900/90 border-slate-800 space-y-5">
              <CardHeader>
                <CardTitle className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                  <Sliders className="h-4 w-4 text-eco-400" /> Confidence Gate Threshold
                </CardTitle>
                <CardDescription>
                  Primary MobileNetV3-Large confidence gate that triggers the DenseNet121 + ResNet50 Verification Path.
                </CardDescription>
              </CardHeader>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-300 font-medium">Fast Path Confidence Gate</span>
                  <span className={`font-mono font-extrabold text-lg ${
                    confidenceThreshold >= 90 ? "text-eco-400" : confidenceThreshold >= 75 ? "text-amber-400" : "text-red-400"
                  }`}>
                    {confidenceThreshold}%
                  </span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="99"
                  value={confidenceThreshold}
                  onChange={(e) => setConfidenceThreshold(Number(e.target.value))}
                  className="w-full accent-eco-500 h-2 rounded-lg"
                />
                <div className="flex justify-between text-[10px] text-slate-600 font-mono">
                  <span>50% (More Cascade)</span>
                  <span>90% (Default)</span>
                  <span>99% (Most Strict)</span>
                </div>
                <div className="p-3 bg-slate-950/80 rounded-lg border border-slate-800 text-slate-400 leading-relaxed">
                  Predictions ≥ <strong className="text-slate-200">{confidenceThreshold}%</strong> use the Fast Path (MobileNetV3-Large only).
                  Below <strong className="text-slate-200">{confidenceThreshold}%</strong>, the Verification Ensemble is invoked.
                  This preference is stored in the browser. The live gate is still the backend <span className="font-mono">CONFIDENCE_THRESHOLD</span>.
                </div>
              </div>
            </Card>

            <Card glow className="bg-slate-900/90 border-slate-800 space-y-4">
              <CardHeader>
                <CardTitle className="text-sm font-semibold text-slate-200">Upload File Size Limit</CardTitle>
                <CardDescription>Maximum image file size accepted by the /predict endpoint.</CardDescription>
              </CardHeader>
              <div className="space-y-3 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-300 font-medium">Max File Size</span>
                  <span className="font-mono font-bold text-eco-400 text-base">{maxFileSize} MB</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="25"
                  value={maxFileSize}
                  onChange={(e) => setMaxFileSize(Number(e.target.value))}
                  className="w-full accent-eco-500 h-2 rounded-lg"
                />
              </div>
            </Card>
          </div>
        )}

        {/* ── Display & Features Section ── */}
        {activeSection === "display" && (
          <div className="space-y-4">
            <Card glow className="bg-slate-900/90 border-slate-800 space-y-4">
              <CardHeader>
                <CardTitle className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                  <Palette className="h-4 w-4 text-eco-400" /> Feature Toggles
                </CardTitle>
              </CardHeader>

              {[
                {
                  id: "gradcam",
                  label: "Grad-CAM Explainability",
                  description: "Show heatmap overlays on prediction results.",
                  value: enableGradCam,
                  toggle: setEnableGradCam,
                },
                {
                  id: "notifications",
                  label: "Real-time Notifications",
                  description: "Alert on cascade triggers and low-confidence predictions.",
                  value: enableNotifications,
                  toggle: setEnableNotifications,
                },
              ].map((feature) => (
                <div key={feature.id} className="flex items-center justify-between py-3 border-b border-slate-800 last:border-0">
                  <div>
                    <div className="text-xs font-semibold text-slate-200">{feature.label}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{feature.description}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => feature.toggle((v: boolean) => !v)}
                    className={`relative inline-flex h-5 w-9 flex-shrink-0 rounded-full border-2 transition-colors duration-200 ${
                      feature.value ? "bg-eco-500 border-eco-500" : "bg-slate-700 border-slate-700"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200 ${
                        feature.value ? "translate-x-4" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              ))}
            </Card>

            <Card className="bg-slate-900/90 border-slate-800 p-4 space-y-3">
              <div className="text-xs font-semibold text-slate-200 flex items-center gap-2">
                <Code2 className="h-4 w-4 text-blue-400" /> Runtime Environment
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: "Vite", value: "v5.4.21" },
                  { label: "React", value: "v18.3.1" },
                  { label: "TypeScript", value: "v5.5.3" },
                  { label: "TailwindCSS", value: "v4.x" },
                ].map((dep) => (
                  <div key={dep.label} className="flex justify-between text-[11px] p-2 bg-slate-950 rounded border border-slate-800">
                    <span className="text-slate-400">{dep.label}</span>
                    <span className="font-mono text-eco-400">{dep.value}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* Save Button */}
        <div className="flex items-center gap-3 pt-2">
          <Button variant="primary" size="md" type="submit" className="min-w-[140px]">
            <Save className="h-4 w-4" /> Save Settings
          </Button>
          {saved && (
            <span className="text-xs text-eco-400 font-semibold flex items-center gap-1 animate-in fade-in duration-200">
              <CheckCircle2 className="h-4 w-4" /> Settings saved successfully!
            </span>
          )}
        </div>
      </form>
    </div>
  );
}

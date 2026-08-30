import React, { useState, useEffect } from "react";
import { classifyImage } from "./api/client";
import { AppLayout } from "./components/layout/AppLayout";
import { LandingHero } from "./components/home/LandingHero";
import { ImageUploadZone } from "./components/camera/ImageUploadZone";
import { PredictionCard } from "./components/prediction/PredictionCard";
import { ProbabilityChart } from "./components/prediction/ProbabilityChart";
import { GradCAMViewer } from "./components/explanation/GradCAMViewer";
import { RecyclingGuidance } from "./components/prediction/RecyclingGuidance";
import { HistoryViewDetailed } from "./components/history/HistoryViewDetailed";
import { AdminOperationsView } from "./components/admin/AdminOperationsView";
import { AnalyticsCharts } from "./components/charts/AnalyticsCharts";
import { ModelRegistryModal } from "./components/admin/ModelRegistryModal";
import { ResearchComparison } from "./components/admin/ResearchComparison";
import { ActiveLearningView } from "./components/views/ActiveLearningView";
import { MonitoringView } from "./components/views/MonitoringView";
import { SettingsView } from "./components/views/SettingsView";
import { HelpView } from "./components/views/HelpView";
import { NormalisedPredictionResult } from "./types/prediction";
import { Sparkles, History as HistoryIcon, BarChart3, ShieldCheck, Cpu } from "lucide-react";

export default function App() {
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [sourceDomain, setSourceDomain] = useState<string>("unknown");
  const [result, setResult] = useState<NormalisedPredictionResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [isAdmin, setIsAdmin] = useState<boolean>(true);
  const [isOperational, setIsOperational] = useState<boolean>(true);
  const [consent, setConsent] = useState<boolean>(false);

  // Check health on mount
  useEffect(() => {
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
    fetch(`${API_BASE_URL}/health`)
      .then((res) => {
        setIsOperational(res.ok);
      })
      .catch(() => {
        setIsOperational(false);
      });
  }, []);

  async function handleImageSelected(file: File) {
    setImagePreviewUrl(URL.createObjectURL(file));
    setResult(null);
    setError(null);
    setIsLoading(true);
    try {
      const response = await classifyImage(file, sourceDomain);
      setResult(response as NormalisedPredictionResult);
      setRefreshKey((k) => k + 1);
    } catch (e: any) {
      setError(e.message || "Failed to analyze image");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AppLayout
      currentTab={activeTab}
      onSelectTab={setActiveTab}
      isOperational={isOperational}
      isAdmin={isAdmin}
      onAdminToggle={setIsAdmin}
    >
      {/* ── 1. Overview / Home Landing Page ── */}
      {activeTab === "overview" && (
        <div className="space-y-8">
          <LandingHero
            onStartPredict={() => setActiveTab("predict")}
            onExploreDashboard={() => setActiveTab("admin-overview")}
          />
        </div>
      )}

      {/* ── 2. Predict / Scan View ── */}
      {activeTab === "predict" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
                <Sparkles className="h-6 w-6 text-eco-400" />
                AI Waste Scanner
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Upload or capture a waste sample image to run the confidence-gated cascade inference pipeline.
              </p>
            </div>
            <span className="text-xs px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-400 font-mono">
              Model: production-v1
            </span>
          </div>

          <ImageUploadZone
            onImageSelected={handleImageSelected}
            sourceDomain={sourceDomain}
            onSourceDomainChange={setSourceDomain}
            isLoading={isLoading}
            imagePreviewUrl={imagePreviewUrl}
            consent={consent}
            onConsentChange={setConsent}
            activePrediction={result ? {
              predicted_class: result.predicted_class,
              confidence: result.confidence,
              inference_path: (result as any).inference_path ?? (result as any).cascade_triggered ? "verification" : "fast",
              models_used: (result as any).models_used ?? [],
            } : null}
            apiError={error}
          />

          {/* Loading Animation */}
          {isLoading && (
            <div className="p-6 rounded-xl border border-eco-500/30 bg-eco-500/5 space-y-3">
              <div className="flex items-center gap-3">
                <div className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-eco-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-eco-500" />
                </div>
                <span className="text-sm font-semibold text-eco-300">
                  Executing Confidence-Gated Cascade Pipeline…
                </span>
              </div>
              <div className="text-xs text-slate-400 font-mono pl-6">
                Step 1: MobileNetV3-Large → Step 2: 90% Threshold Check → Step 3: Verification Ensemble if required
              </div>
            </div>
          )}

          {/* Error Banner */}
          {error && (
            <div className="p-4 rounded-xl border border-red-500/40 bg-red-500/10 text-sm font-medium text-red-400 flex items-center gap-2">
              <span>⚠️</span> {error}
            </div>
          )}

          {/* Full Prediction Results Suite */}
          {result && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <PredictionCard result={result} />

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ProbabilityChart
                  probabilities={result.all_class_probabilities}
                  predictedClass={result.predicted_class}
                />
                <GradCAMViewer
                  originalImageB64={imagePreviewUrl}
                  heatmapB64={result.heatmap_base64}
                  predictedClass={result.predicted_class}
                  explanationText={result.explanation_text}
                  xaiStats={result.xai_stats}
                />
              </div>

              <RecyclingGuidance
                recommendation={result.recommendation}
                predictedClass={result.predicted_class}
              />
            </div>
          )}

          {/* Prediction History Table */}
          <HistoryViewDetailed refreshKey={refreshKey} />
        </div>
      )}

      {/* ── 3. History View ── */}
      {activeTab === "history" && (
        <div className="space-y-6">
          <div className="pb-2 border-b border-slate-800/80">
            <h1 className="text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
              <HistoryIcon className="h-6 w-6 text-eco-400" />
              Prediction Audit History
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Historical record of waste predictions persisted via PostgreSQL (wastelens).
            </p>
          </div>
          <HistoryViewDetailed refreshKey={refreshKey} />
        </div>
      )}

      {/* ── 4. Analytics View ── */}
      {activeTab === "analytics" && (
        <div className="space-y-6">
          <div className="pb-2 border-b border-slate-800/80">
            <h1 className="text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
              <BarChart3 className="h-6 w-6 text-eco-400" />
              Telemetry & Performance Analytics
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Aggregated insights across five-class predictions and source domain distribution.
            </p>
          </div>
          <AdminOperationsView />
        </div>
      )}

      {/* ── 5. Model Insights View ── */}
      {activeTab === "models" && (
        <div className="space-y-6">
          <div className="pb-2 border-b border-slate-800/80">
            <h1 className="text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
              <Cpu className="h-6 w-6 text-eco-400" />
              Model Architecture & Research Evaluation
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Cascade pipeline production checkpoints and comparative benchmarks.
            </p>
          </div>
          <ResearchComparison />
        </div>
      )}

      {/* ── 6. Admin Overview View ── */}
      {activeTab === "admin-overview" && <AdminOperationsView />}

      {/* ── 7. Monitoring View ── */}
      {activeTab === "monitoring" && <MonitoringView />}

      {/* ── 8. Model Registry View ── */}
      {activeTab === "model-registry" && (
        <div className="space-y-6">
          <div className="pb-2 border-b border-slate-800/80">
            <h1 className="text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
              <Cpu className="h-6 w-6 text-purple-400" />
              Model Registry Management
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Manage production checkpoints, activate model versions, or execute rollbacks.
            </p>
          </div>
          <ModelRegistryModal />
        </div>
      )}

      {/* ── 9. Active Learning View ── */}
      {activeTab === "active-learning" && <ActiveLearningView />}

      {/* ── 10. Settings View ── */}
      {activeTab === "settings" && <SettingsView />}

      {/* ── 11. Help & Docs View ── */}
      {activeTab === "help" && <HelpView />}
    </AppLayout>
  );
}

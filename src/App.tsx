import React, { useState, useEffect } from "react";
import { classifyImage, checkHealth, restoreAdminSession, validateAdminSession } from "./api/client";
import { loadAppSettings } from "./config/appSettings";
import { AppLayout } from "./components/layout/AppLayout";
import { LandingHero } from "./components/home/LandingHero";
import { ImageUploadZone } from "./components/camera/ImageUploadZone";
import { PredictionCard } from "./components/prediction/PredictionCard";
import { ProbabilityChart } from "./components/prediction/ProbabilityChart";
import { GradCAMViewer } from "./components/explanation/GradCAMViewer";
import { RecyclingGuidance } from "./components/prediction/RecyclingGuidance";
import { HistoryViewDetailed } from "./components/history/HistoryViewDetailed";
import { AdminOperationsView } from "./components/admin/AdminOperationsView";
import { ModelRegistryModal } from "./components/admin/ModelRegistryModal";
import { ResearchComparison } from "./components/admin/ResearchComparison";
import { ActiveLearningView } from "./components/views/ActiveLearningView";
import { MonitoringView } from "./components/views/MonitoringView";
import { SettingsView } from "./components/views/SettingsView";
import { HelpView } from "./components/views/HelpView";
import { NormalisedPredictionResult } from "./types/prediction";
import { Sparkles, History as HistoryIcon, BarChart3, Cpu } from "lucide-react";

const ADMIN_TABS = new Set([
  "analytics",
  "admin-overview",
  "monitoring",
  "model-registry",
  "active-learning",
]);

export default function App() {
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [sourceDomain, setSourceDomain] = useState<string>("unknown");
  const [result, setResult] = useState<NormalisedPredictionResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [isAdmin, setIsAdmin] = useState<boolean>(() => restoreAdminSession());
  const [isOperational, setIsOperational] = useState<boolean>(true);
  const [consent, setConsent] = useState<boolean>(false);
  const [historySearch, setHistorySearch] = useState("");
  const [maxFileSizeMb, setMaxFileSizeMb] = useState(() => loadAppSettings().maxFileSize);
  const [enableGradCam, setEnableGradCam] = useState(() => loadAppSettings().enableGradCam);

  useEffect(() => {
    checkHealth()
      .then((data) => {
        setIsOperational(Boolean(data?.status === "healthy"));
      })
      .catch(() => {
        setIsOperational(false);
      });
  }, []);

  useEffect(() => {
    validateAdminSession().then(setIsAdmin);
  }, []);

  useEffect(() => {
    function applySettings() {
      const settings = loadAppSettings();
      setMaxFileSizeMb(settings.maxFileSize);
      setEnableGradCam(settings.enableGradCam);
    }
    window.addEventListener("ecovision-settings-changed", applySettings);
    return () => window.removeEventListener("ecovision-settings-changed", applySettings);
  }, []);

  useEffect(() => {
    if (!isAdmin && ADMIN_TABS.has(activeTab)) {
      setActiveTab("overview");
    }
  }, [isAdmin, activeTab]);

  async function handleImageSelected(file: File, source = "FILE_UPLOAD") {
    setImagePreviewUrl(URL.createObjectURL(file));
    setResult(null);
    setError(null);
    setIsLoading(true);
    try {
      const response = await classifyImage(file, sourceDomain, source, consent, enableGradCam);
      setResult(response as NormalisedPredictionResult);
      setRefreshKey((k) => k + 1);
    } catch (e: any) {
      setError(e.message || "Failed to analyze image");
    } finally {
      setIsLoading(false);
    }
  }

  function handleSearch(query: string) {
    setHistorySearch(query);
    setActiveTab("history");
  }

  return (
    <AppLayout
      currentTab={activeTab}
      onSelectTab={setActiveTab}
      isOperational={isOperational}
      isAdmin={isAdmin}
      onAdminChange={setIsAdmin}
      onSearch={handleSearch}
    >
      {activeTab === "overview" && (
        <div className="space-y-8">
          <LandingHero
            onStartPredict={() => setActiveTab("predict")}
            onExploreDashboard={() => setActiveTab(isAdmin ? "admin-overview" : "predict")}
          />
        </div>
      )}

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
              Model: Active Inference Configuration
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
            maxFileSizeMb={maxFileSizeMb}
            activePrediction={result ? {
              predicted_class: result.predicted_class,
              confidence: result.confidence,
              inference_path: (result as any).inference_path ?? ((result as any).cascade_triggered ? "verification" : "fast"),
              models_used: (result as any).models_used ?? [],
            } : null}
            apiError={error}
          />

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

          {error && (
            <div className="p-4 rounded-xl border border-red-500/40 bg-red-500/10 text-sm font-medium text-red-400 flex items-center gap-2">
              <span>⚠️</span> {error}
            </div>
          )}

          {result && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <PredictionCard result={result} />

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ProbabilityChart
                  probabilities={result.all_class_probabilities}
                  predictedClass={result.predicted_class}
                />
                {enableGradCam ? (
                  <GradCAMViewer
                    originalImageB64={imagePreviewUrl}
                    heatmapB64={result.heatmap_base64}
                    predictedClass={result.predicted_class}
                    explanationText={result.explanation_text}
                    xaiStats={result.xai_stats}
                  />
                ) : (
                  <div className="p-4 rounded-xl border border-slate-800 bg-slate-900 text-sm text-slate-400">
                    Grad-CAM is turned off in Settings.
                  </div>
                )}
              </div>

              <RecyclingGuidance
                recommendation={result.recommendation}
                predictedClass={result.predicted_class}
              />
            </div>
          )}

          <HistoryViewDetailed refreshKey={refreshKey} />
        </div>
      )}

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
          <HistoryViewDetailed refreshKey={refreshKey} initialSearchQuery={historySearch} />
        </div>
      )}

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
          <AdminOperationsView readOnly />
        </div>
      )}

      {activeTab === "models" && (
        <ResearchComparison />
      )}

      {activeTab === "admin-overview" && <AdminOperationsView />}
      {activeTab === "monitoring" && <MonitoringView />}

      {activeTab === "model-registry" && (
        <div className="space-y-6">
          <div className="pb-2 border-b border-slate-800/80">
            <h1 className="text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
              <Cpu className="h-6 w-6 text-purple-400" />
              Model Registry Management
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Demo table only — activate/rollback is not connected to the inference backend.
            </p>
          </div>
          <ModelRegistryModal />
        </div>
      )}

      {activeTab === "active-learning" && <ActiveLearningView />}
      {activeTab === "settings" && <SettingsView />}
      {activeTab === "help" && <HelpView />}
    </AppLayout>
  );
}

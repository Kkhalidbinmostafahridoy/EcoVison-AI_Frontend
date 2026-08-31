import { getApiBaseUrl } from "@/config/appSettings";

const TOKEN_KEY = "ecovision-admin-token";
const TOKEN_EXP_KEY = "ecovision-admin-token-exp";
const REQUIRED_AUDIT_CONTRACT_VERSION = "2026-08-audit-v1";

function apiBase() {
  return getApiBaseUrl();
}

/**
 * Maps the backend's nested PredictionResponse into the flat shape
 * expected by the prediction UI.
 */
function normaliseResponse(raw) {
  if (!raw) {
    return {
      predicted_class: "Unknown",
      confidence: 0,
      all_class_probabilities: null,
      cascade_triggered: false,
      models_used: [],
      inference_time_ms: 0,
      heatmap_base64: null,
      explanation_text: null,
      recommendation: buildRecommendation("Unknown"),
    };
  }

  const predictedClass =
    raw.predicted_class ?? raw.prediction?.predicted_class ?? raw.prediction?.class ?? "Unknown";

  const rawProbabilities =
    raw.all_class_probabilities ?? raw.prediction?.probabilities ?? raw.probabilities ?? null;

  const confidence = raw.confidence ?? raw.prediction?.confidence ?? 0;

  const cascadeTriggered =
    raw.cascade_triggered !== undefined
      ? Boolean(raw.cascade_triggered)
      : raw.prediction?.path === "verification";

  const modelsUsed = raw.models_used ?? raw.prediction?.models_used ?? [];

  const inferenceTimeMs = raw.inference_time_ms ?? raw.prediction?.inference_time_ms ?? 0;

  const rawHeatmap = raw.heatmap_base64 ?? raw.explanation?.heatmap ?? null;

  const heatmap = rawHeatmap
    ? rawHeatmap.startsWith("data:")
      ? rawHeatmap
      : `data:image/jpeg;base64,${rawHeatmap}`
    : null;

  const explanationText =
    raw.explanation_text ??
    (raw.explanation?.available
      ? `Explanation generated using ${raw.explanation.type ?? "Grad-CAM"}.`
      : `Features concentrated heavily on the ${predictedClass.toLowerCase()} characteristics.`);

  const recommendation = raw.recommendation ?? buildRecommendation(predictedClass);

  return {
    predicted_class: predictedClass,
    confidence: confidence,
    all_class_probabilities: rawProbabilities,
    cascade_triggered: cascadeTriggered,
    inference_path: raw.inference_path ?? raw.prediction?.path ?? (cascadeTriggered ? "verification" : "fast"),
    source: raw.source ?? "NOT_RECORDED",
    audit_contract_version: raw.audit_contract_version ?? null,
    model_name: raw.model_name ?? modelsUsed.join(", "),
    model_version: raw.model_version ?? "unknown",
    checkpoint_hash: raw.checkpoint_hash ?? null,
    models_used: modelsUsed,
    inference_time_ms: inferenceTimeMs,
    heatmap_base64: heatmap,
    explanation_text: explanationText,
    recommendation: recommendation,
    dataset_provenance: raw.dataset_provenance ?? null,
    xai_stats: raw.xai_stats ?? null,
    image_url: raw.image_url ?? null,
    latency_breakdown: raw.latency_breakdown ?? null,
  };
}

const RECOMMENDATIONS = {
  Cardboard: {
    bin: "♻️ Recycling Bin",
    general_instruction: "Flatten boxes and remove any tape or staples before recycling.",
    bangladesh_note: "Sell to local karkhana (scrap dealers) or place in blue recycling bins.",
  },
  Glass: {
    bin: "🟢 Glass Recycling Bin",
    general_instruction: "Rinse containers and remove lids. Do not mix with broken glass.",
    bangladesh_note: "Glass recycling infrastructure is limited — check for local glass collectors.",
  },
  Metal: {
    bin: "🔵 Metal / Recycling Bin",
    general_instruction: "Rinse cans and crush to save space.",
    bangladesh_note: "Scrap metal has good resale value; sell to local scrap dealers (bhangari).",
  },
  Paper: {
    bin: "♻️ Recycling Bin",
    general_instruction: "Keep dry. Remove plastic coatings if possible before recycling.",
    bangladesh_note: "Paper mills in Dhaka accept clean paper — contact local karkhana.",
  },
  Plastic: {
    bin: "🟡 Plastic Recycling Bin",
    general_instruction: "Rinse, remove lids, and flatten bottles. Check resin code for local acceptance.",
    bangladesh_note: "Many plastics are collected informally. PET bottles (code 1) have the best resale.",
  },
};

function buildRecommendation(predictedClass) {
  return (
    RECOMMENDATIONS[predictedClass] ?? {
      bin: "🗑️ General Waste Bin",
      general_instruction: "Dispose of responsibly in the nearest waste bin.",
      bangladesh_note: null,
    }
  );
}

function adminHeaders() {
  const headers = {};
  const token = getStoredAdminToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export function getStoredAdminToken() {
  try {
    const exp = Number(sessionStorage.getItem(TOKEN_EXP_KEY) || 0);
    if (exp && Date.now() > exp) {
      adminLogout();
      return null;
    }
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function restoreAdminSession() {
  return Boolean(getStoredAdminToken());
}

export async function validateAdminSession() {
  if (!getStoredAdminToken()) return false;
  try {
    const response = await fetch(`${apiBase()}/auth/session`, { headers: adminHeaders() });
    if (response.ok) return true;
  } catch {
    // Network failures are represented by normal health/UI indicators.
  }
  adminLogout();
  return false;
}

export async function checkHealth() {
  const response = await fetch(`${apiBase()}/health`);
  if (!response.ok) throw new Error("Health check failed");
  return response.json();
}

export async function classifyImage(file, sourceDomain = "unknown", source = "API", consent = false, explain = true) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("consent", consent ? "true" : "false");

  const params = new URLSearchParams({
    source_domain: sourceDomain,
    source,
    explain: explain ? "true" : "false",
  });

  const response = await fetch(`${apiBase()}/predict?${params.toString()}`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const detail = await response.json().catch(() => ({}));
    throw new Error(detail.detail || `Request failed with status ${response.status}`);
  }

  const raw = await response.json();
  if (raw.audit_contract_version !== REQUIRED_AUDIT_CONTRACT_VERSION) {
    throw new Error("The backend is outdated and did not return the required audit provenance. Restart the current backend before using this result.");
  }
  return normaliseResponse(raw);
}

export async function getHistory(limit = 20) {
  const response = await fetch(`${apiBase()}/history?limit=${limit}`, { cache: "no-store" });
  if (!response.ok) throw new Error("Failed to load history");
  return response.json();
}

export async function adminLogin(password) {
  const response = await fetch(`${apiBase()}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  if (!response.ok) throw new Error("Invalid admin password");
  const data = await response.json();
  const ttlMs = (data.expires_in_seconds || 86400) * 1000;
  sessionStorage.setItem(TOKEN_KEY, data.token);
  sessionStorage.setItem(TOKEN_EXP_KEY, String(Date.now() + ttlMs));
  return data;
}

export function adminLogout() {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_EXP_KEY);
}

export async function getAdminStats() {
  const response = await fetch(`${apiBase()}/admin/stats`, { headers: adminHeaders() });
  if (response.status === 401 || response.status === 403) {
    throw new Error("Admin login required to view telemetry.");
  }
  if (!response.ok) throw new Error("Failed to load admin stats");
  return response.json();
}

export async function getAnalyticsStats() {
  const response = await fetch(`${apiBase()}/analytics/summary`, { cache: "no-store" });
  if (!response.ok) throw new Error("Failed to load real-time analytics summary");
  return response.json();
}

export async function resetTelemetry() {
  const response = await fetch(`${apiBase()}/admin/reset-telemetry`, {
    method: "POST",
    headers: adminHeaders(),
  });
  if (response.status === 401 || response.status === 403) {
    throw new Error("Admin login required to reset telemetry.");
  }
  if (!response.ok) throw new Error("Failed to reset telemetry");
  return response.json();
}

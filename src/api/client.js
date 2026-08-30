const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

/**
 * Maps the backend's nested PredictionResponse into the flat shape
 * expected by PredictionResult.jsx:
 *   result.predicted_class          ← prediction.class / prediction.predicted_class
 *   result.confidence               ← prediction.confidence
 *   result.all_class_probabilities  ← prediction.probabilities
 *   result.cascade_triggered        ← prediction.path === "verification"
 *   result.models_used              ← prediction.models_used
 *   result.inference_time_ms        ← (not provided by backend, default 0)
 *   result.heatmap_base64           ← explanation.heatmap (prefixed with data URI if needed)
 *   result.explanation_text         ← derived from explanation.type
 *   result.recommendation           ← derived from predicted_class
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

  // Handle flat backend NormalisedPredictionResult
  const predictedClass =
    raw.predicted_class ?? raw.prediction?.predicted_class ?? raw.prediction?.class ?? "Unknown";
  
  const rawProbabilities =
    raw.all_class_probabilities ?? raw.prediction?.probabilities ?? raw.probabilities ?? null;
  
  const confidence =
    raw.confidence ?? raw.prediction?.confidence ?? 0;

  const cascadeTriggered =
    raw.cascade_triggered !== undefined
      ? Boolean(raw.cascade_triggered)
      : raw.prediction?.path === "verification";

  const modelsUsed =
    raw.models_used ?? raw.prediction?.models_used ?? [];

  const inferenceTimeMs =
    raw.inference_time_ms ?? raw.prediction?.inference_time_ms ?? 0;

  const rawHeatmap =
    raw.heatmap_base64 ?? raw.explanation?.heatmap ?? null;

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

  const recommendation =
    raw.recommendation ?? buildRecommendation(predictedClass);

  return {
    predicted_class: predictedClass,
    confidence: confidence,
    all_class_probabilities: rawProbabilities,
    cascade_triggered: cascadeTriggered,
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


/** Simple lookup table — extend as needed. */
const RECOMMENDATIONS = {
  Cardboard: {
    bin: "♻️ Recycling Bin",
    general_instruction:
      "Flatten boxes and remove any tape or staples before recycling.",
    bangladesh_note:
      "Sell to local karkhana (scrap dealers) or place in blue recycling bins.",
  },
  Glass: {
    bin: "🟢 Glass Recycling Bin",
    general_instruction:
      "Rinse containers and remove lids. Do not mix with broken glass.",
    bangladesh_note:
      "Glass recycling infrastructure is limited — check for local glass collectors.",
  },
  Metal: {
    bin: "🔵 Metal / Recycling Bin",
    general_instruction: "Rinse cans and crush to save space.",
    bangladesh_note:
      "Scrap metal has good resale value; sell to local scrap dealers (bhangari).",
  },
  Paper: {
    bin: "♻️ Recycling Bin",
    general_instruction:
      "Keep dry. Remove plastic coatings if possible before recycling.",
    bangladesh_note:
      "Paper mills in Dhaka accept clean paper — contact local karkhana.",
  },
  Plastic: {
    bin: "🟡 Plastic Recycling Bin",
    general_instruction:
      "Rinse, remove lids, and flatten bottles. Check resin code for local acceptance.",
    bangladesh_note:
      "Many plastics are collected informally. PET bottles (code 1) have the best resale.",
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

export async function classifyImage(file, sourceDomain = "unknown") {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(
    `${API_BASE_URL}/predict?source_domain=${encodeURIComponent(sourceDomain)}`,
    { method: "POST", body: formData }
  );

  if (!response.ok) {
    const detail = await response.json().catch(() => ({}));
    throw new Error(detail.detail || `Request failed with status ${response.status}`);
  }

  const raw = await response.json();
  return normaliseResponse(raw);
}

export async function getHistory(limit = 20) {
  const response = await fetch(`${API_BASE_URL}/history?limit=${limit}`, { cache: 'no-store' });
  if (!response.ok) throw new Error("Failed to load history");
  return response.json();
}

let currentSessionToken = null;

export async function adminLogin(password) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password })
  });
  if (!response.ok) throw new Error("Invalid admin password");
  const data = await response.json();
  currentSessionToken = data.token;
  return data;
}

export async function getAdminStats() {
  const headers = {};
  if (currentSessionToken) {
    headers["Authorization"] = `Bearer ${currentSessionToken}`;
  }
  const response = await fetch(`${API_BASE_URL}/admin/stats`, { headers });
  if (!response.ok) throw new Error("Failed to load admin stats");
  return response.json();
}

export type WasteCategory = 'Cardboard' | 'Glass' | 'Metal' | 'Paper' | 'Plastic';

export type InferencePath = 'fast' | 'verification';

export interface PredictionDetail {
  predicted_class: WasteCategory | string;
  confidence: number;
  path: InferencePath | string;
  models_used: string[];
  probabilities?: Record<string, number> | null;
  inference_time_ms?: number;
}

export interface ExplanationDetail {
  available: boolean;
  type?: string | null;
  heatmap?: string | null;
}

export interface RecyclingRecommendation {
  bin: string;
  general_instruction: string;
  bangladesh_note?: string | null;
}

export interface DatasetProvenance {
  is_dataset_image: boolean;
  dataset_split: string;
  origin_country: string;
  original_filename?: string | null;
}

export interface XAIStats {
  coverage_percent?: number | null;
  region?: string | null;
  activation_spread?: string | null;
  raw_peak_activation?: number | null;
  deletion_auc?: number | null;
}

export interface LatencyBreakdown {
  preprocessing_ms: number;
  model_inference_ms: number;
  xai_gradcam_ms: number;
  cloud_upload_ms: number;
  db_write_ms: number;
  other_overhead_ms?: number | null;
  total_e2e_ms: number;
}

export interface NormalisedPredictionResult {
  predicted_class: string;
  confidence: number;
  all_class_probabilities: Record<string, number> | null;
  cascade_triggered: boolean;
  inference_path?: InferencePath | string;
  source?: "WEBCAM" | "MOBILE_CAMERA" | "FILE_UPLOAD" | "TEST_SAMPLE" | "API";
  audit_contract_version?: string;
  prediction_path?: InferencePath | string;
  model_version?: string;
  model_name?: string;
  model_version?: string;
  checkpoint_hash?: string | null;
  models_used: string[];
  inference_time_ms: number;
  heatmap_base64: string | null;
  explanation_text: string | null;
  recommendation: RecyclingRecommendation;
  dataset_provenance?: DatasetProvenance | null;
  xai_stats?: XAIStats | null;
  image_url?: string | null;
  latency_breakdown?: LatencyBreakdown | null;
}


export interface PredictionHistoryItem {
  id: string;
  created_at: string;
  predicted_class: string;
  confidence: number;
  cascade_triggered: boolean;
  models_used?: string[];
  source_domain?: string;
  source?: "WEBCAM" | "MOBILE_CAMERA" | "FILE_UPLOAD" | "TEST_SAMPLE" | "API";
}

export interface AdminStats {
  total_predictions: number;
  average_confidence: number;
  cascade_trigger_rate: number;
  average_latency_ms: number;
  p50_latency_ms?: number;
  p95_latency_ms?: number;
  fastpath_p50_ms?: number;
  fastpath_n?: number;
  verification_p95_ms?: number;
  verification_n?: number;
  average_e2e_ms?: number;
  latency_metric?: string;
  persisted_records_total?: number;
  audit_eligible_predictions?: number;
  excluded_legacy_records?: number;
  cached_predictions_excluded_from_sla?: number;
  sla_eligible_samples?: number;
  fastpath_sla_samples?: number;
  verification_sla_samples?: number;
  class_distribution: Record<string, number>;
  domain_breakdown: Record<string, number>;
}

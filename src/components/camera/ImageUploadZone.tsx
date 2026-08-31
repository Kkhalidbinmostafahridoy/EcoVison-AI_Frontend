import React, { useRef, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { CameraScanner, ActivePrediction } from "./CameraScanner";
import { PRESET_SAMPLES, svgDataUriToJpegFile } from "@/config/presetSamples";
import { Upload, FileImage, ShieldCheck, AlertCircle, Sparkles } from "lucide-react";

interface ImageUploadZoneProps {
  onImageSelected: (file: File, source: "WEBCAM" | "FILE_UPLOAD" | "TEST_SAMPLE") => void;
  sourceDomain: string;
  onSourceDomainChange: (domain: string) => void;
  isLoading?: boolean;
  imagePreviewUrl?: string | null;
  consent: boolean;
  onConsentChange: (consent: boolean) => void;
  maxFileSizeMb?: number;
  activePrediction?: ActivePrediction | null;
  apiError?: string | null;
}

export function ImageUploadZone({
  onImageSelected,
  sourceDomain,
  onSourceDomainChange,
  isLoading,
  imagePreviewUrl,
  consent,
  onConsentChange,
  maxFileSizeMb = 10,
  activePrediction,
  apiError,
}: ImageUploadZoneProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [selectedFileInfo, setSelectedFileInfo] = useState<{ name: string; size: string } | null>(null);

  const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
  const MAX_SIZE_MB = maxFileSizeMb;

  function validateAndSelect(file: File, source: "WEBCAM" | "FILE_UPLOAD" = "FILE_UPLOAD") {
    setValidationError(null);

    if (!ALLOWED_TYPES.includes(file.type)) {
      setValidationError("Invalid file format. Please upload a JPEG, PNG, or WEBP image.");
      return;
    }

    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setValidationError(`Image file size exceeds max limit of ${MAX_SIZE_MB} MB.`);
      return;
    }

    const sizeStr = (file.size / (1024 * 1024)).toFixed(2) + " MB";
    setSelectedFileInfo({ name: file.name, size: sizeStr });
    onImageSelected(file, source);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) validateAndSelect(file, "FILE_UPLOAD");
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) validateAndSelect(file, "FILE_UPLOAD");
  }

  async function handleSelectPreset(preset: typeof PRESET_SAMPLES[0]) {
    try {
      const file = await svgDataUriToJpegFile(preset.svgDataUri, `${preset.id}.jpg`);
      setSelectedFileInfo({ name: preset.name, size: "Preset Sample" });
      onImageSelected(file, "TEST_SAMPLE");
    } catch {
      setValidationError("Could not prepare the preset sample. Please upload a JPEG, PNG, or WEBP image.");
    }
  }

  return (
    <Card glow className="bg-slate-900/95 border-slate-800 space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Upload className="h-4 w-4 text-eco-400" />
            Waste Sample Input
          </h3>
          <p className="text-xs text-slate-400">
            Select an image, capture via webcam, or pick a 1-click test sample below.
          </p>
        </div>

        {/* Source domain tagger */}
        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-400">Domain Tag:</label>
          <select
            value={sourceDomain}
            onChange={(e) => onSourceDomainChange(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-slate-200 focus:outline-none focus:border-eco-500"
          >
            <option value="unknown">🌐 Auto (Unknown)</option>
            <option value="bangladesh">🇧🇩 Bangladesh</option>
            <option value="international">🌍 International</option>
          </select>
        </div>
      </div>

      {/* 1-Click Preset Samples Strip */}
      <div className="space-y-1.5">
        <div className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
          <Sparkles className="h-3 w-3 text-eco-400" /> 1-Click Test Samples:
        </div>
        <p className="text-[10px] text-amber-400/90">
          Synthetic SVG drawings — not real waste photos. Wrong labels at high confidence are expected here; use a camera or file upload for a realistic check.
        </p>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {PRESET_SAMPLES.map((preset) => (
            <button
              key={preset.id}
              disabled={isLoading}
              onClick={() => handleSelectPreset(preset)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-eco-500/50 hover:bg-slate-800/60 text-xs font-medium text-slate-300 transition-all flex-shrink-0"
            >
              <span>{preset.icon}</span>
              <span>{preset.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Drag & Drop Area */}
      <div
        onClick={() => !isLoading && fileInputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-xl p-6 sm:p-8 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center gap-3 ${
          isDragOver
            ? "border-eco-500 bg-eco-500/10 scale-[1.01]"
            : "border-slate-800 hover:border-slate-700 bg-slate-950/40"
        } ${isLoading ? "pointer-events-none opacity-60" : ""}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/svg+xml"
          className="hidden"
          onChange={handleFileChange}
        />

        {imagePreviewUrl ? (
          <div className="relative group max-w-xs">
            <img
              src={imagePreviewUrl}
              alt="Selected waste sample preview"
              className="max-h-48 rounded-lg border border-slate-700 shadow-md object-cover mx-auto"
            />
            {selectedFileInfo && (
              <div className="mt-2 text-xs text-slate-400 flex items-center justify-center gap-2">
                <FileImage className="h-3.5 w-3.5 text-eco-400" />
                <span className="truncate max-w-[160px] font-mono">{selectedFileInfo.name}</span>
                <span>({selectedFileInfo.size})</span>
              </div>
            )}
            <div className="text-[11px] text-eco-400 mt-1 font-semibold">
              Click or drag to replace image
            </div>
          </div>
        ) : (
          <>
            <div className="h-12 w-12 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center text-eco-400 shadow-inner">
              <Upload className="h-6 w-6" />
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-200">
                Drop your image here, or <span className="text-eco-400 underline">browse</span>
              </div>
              <div className="text-xs text-slate-500 mt-1">
                Supports JPG, JPEG, PNG, WEBP (Max {MAX_SIZE_MB} MB)
              </div>
            </div>
          </>
        )}
      </div>

      {validationError && (
        <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 p-2.5 rounded-lg flex items-center gap-2">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          {validationError}
        </div>
      )}

      {/* Control Buttons & Camera Scanner */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button
            variant="primary"
            size="md"
            disabled={isLoading}
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 sm:flex-none"
          >
            <Upload className="h-4 w-4" /> Browse Image
          </Button>

          <CameraScanner onCapture={(file) => validateAndSelect(file, "WEBCAM")} isLoading={isLoading} activePrediction={activePrediction} apiError={apiError} />
        </div>

        {/* Explicit Consent Opt-In Checkbox */}
        <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer hover:text-slate-200 select-none">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => onConsentChange(e.target.checked)}
            className="rounded border-slate-800 bg-slate-950 text-eco-500 focus:ring-eco-500 h-3.5 w-3.5"
          />
          <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
          <span>Opt-in: Store image to Cloudinary when credentials are configured. The Active Learning review queue is a separate UI demo and does not list these samples yet.</span>
        </label>
      </div>
    </Card>
  );
}

import React, { useRef, useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/Button";
import {
  Camera,
  X,
  Scan,
  AlertCircle,
  RefreshCw,
  Radio,
  Sparkles,
  CheckCircle2,
  Sliders,
  AlertTriangle,
  Zap,
  ShieldCheck,
  RotateCcw
} from "lucide-react";

export const SUPPORTED_CLASSES = ["Cardboard", "Glass", "Metal", "Paper", "Plastic"] as const;
export type SupportedClass = (typeof SUPPORTED_CLASSES)[number];

const CLASS_CONFIG: Record<SupportedClass, { icon: string; symbol: string; color: string; badgeBg: string }> = {
  Cardboard: { icon: "📦", symbol: "📦", color: "#f59e0b", badgeBg: "bg-amber-500/20 text-amber-300 border-amber-500/40" },
  Glass:     { icon: "◇",  symbol: "🟢", color: "#06b6d4", badgeBg: "bg-cyan-500/20 text-cyan-300 border-cyan-500/40" },
  Metal:     { icon: "⚙",  symbol: "🔵", color: "#3b82f6", badgeBg: "bg-blue-500/20 text-blue-300 border-blue-500/40" },
  Paper:     { icon: "📄", symbol: "📄", color: "#a855f7", badgeBg: "bg-purple-500/20 text-purple-300 border-purple-500/40" },
  Plastic:   { icon: "♻",  symbol: "🟡", color: "#22c55e", badgeBg: "bg-green-500/20 text-green-300 border-green-500/40" },
};

export interface ActivePrediction {
  predicted_class: string;
  confidence: number;
  inference_path?: string; // 'fast' | 'verification'
  models_used?: string[];
  bounding_box?: [number, number, number, number] | null;
}

interface CameraScannerProps {
  onCapture: (file: File, closeAfter?: boolean) => void;
  isLoading?: boolean;
  activePrediction?: ActivePrediction | null;
  apiError?: string | null;
}

type CameraState =
  | "idle"
  | "requesting-permission"
  | "initializing"
  | "ready"
  | "scanning"
  | "object-detected"
  | "supported"
  | "low-confidence"
  | "unknown"
  | "camera-error"
  | "api-error";

export function CameraScanner({ onCapture, isLoading, activePrediction, apiError }: CameraScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<"environment" | "user">("user");
  const [isLiveAutoScan, setIsLiveAutoScan] = useState(true);
  const [isVideoReady, setIsVideoReady] = useState(false);

  // Frontend Display Threshold ONLY (Default: 65% / 0.65, Range: 50% - 90%)
  const [confidenceThreshold, setConfidenceThreshold] = useState<number>(0.65);

  // Temporal prediction history buffer for UI stability
  const [recentPredictionsBuffer, setRecentPredictionsBuffer] = useState<string[]>([]);
  const [isTemporalAnalyzing, setIsTemporalAnalyzing] = useState(false);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsVideoReady(false);
  }, []);

  async function startCameraStream(preferredFacing: "environment" | "user" = facingMode) {
    setCameraError(null);
    setIsVideoReady(false);
    stopStream();

    try {
      let stream: MediaStream | null = null;

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: preferredFacing },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
      } catch {
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: preferredFacing },
            audio: false,
          });
        } catch {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        }
      }

      if (!stream) {
        throw new Error("Could not acquire video stream from camera device.");
      }

      streamRef.current = stream;
      setIsOpen(true);
      setIsLiveAutoScan(true);
    } catch (err: any) {
      console.error("Camera access error:", err);
      setCameraError("Camera Access Required. Please allow camera access from your browser settings.");
      setIsOpen(false);
    }
  }

  function closeCamera() {
    stopStream();
    setIsLiveAutoScan(false);
    setIsOpen(false);
    setRecentPredictionsBuffer([]);
  }

  // Robust callback ref to handle video element mounting and readiness
  const setVideoRef = useCallback((node: HTMLVideoElement | null) => {
    videoRef.current = node;
    if (node && streamRef.current) {
      node.srcObject = streamRef.current;

      const playVideo = () => {
        node.play().then(() => {
          setIsVideoReady(true);
        }).catch((err) => {
          console.warn("Auto-play warning:", err);
          setIsVideoReady(true);
        });
      };

      if (node.readyState >= 1) {
        playVideo();
      } else {
        node.onloadedmetadata = playVideo;
      }
    }
  }, []);

  // Clean up stream on unmount
  useEffect(() => {
    return () => {
      stopStream();
    };
  }, [stopStream]);

  function capturePhoto(closeAfterCapture = true) {
    const video = videoRef.current;
    if (!video || !streamRef.current) return;

    const width = video.videoWidth || 640;
    const height = video.videoHeight || 480;

    if (width === 0 || height === 0 || video.readyState < 2) {
      console.warn("Video stream not ready yet for capture.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    if (ctx) {
      ctx.drawImage(video, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (blob && blob.size > 1000) {
            const file = new File([blob], `camera-scan-${Date.now()}.jpg`, {
              type: "image/jpeg",
            });
            onCapture(file, closeAfterCapture);
            if (closeAfterCapture) {
              closeCamera();
            }
          }
        },
        "image/jpeg",
        0.95
      );
    }
  }

  // Temporal stability buffer updates
  useEffect(() => {
    if (activePrediction?.predicted_class) {
      setRecentPredictionsBuffer((prev) => {
        const next = [...prev, activePrediction.predicted_class].slice(-4);
        const uniqueClasses = new Set(next);
        if (next.length >= 3 && uniqueClasses.size > 2) {
          setIsTemporalAnalyzing(true);
        } else {
          setIsTemporalAnalyzing(false);
        }
        return next;
      });
    }
  }, [activePrediction]);

  // Live Auto Scan interval
  useEffect(() => {
    let intervalId: any = null;
    if (isOpen && isLiveAutoScan && !isLoading && isVideoReady) {
      intervalId = setInterval(() => {
        capturePhoto(false);
      }, 2500);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isOpen, isLiveAutoScan, isLoading, isVideoReady]);

  async function toggleCamera() {
    const nextFacing = facingMode === "environment" ? "user" : "environment";
    setFacingMode(nextFacing);
    await startCameraStream(nextFacing);
  }

  // 5-Class and Confidence evaluation
  const isSupportedClass = Boolean(
    activePrediction?.predicted_class &&
    SUPPORTED_CLASSES.some(
      (c) => c.toLowerCase() === activePrediction.predicted_class.toLowerCase()
    )
  );

  const isAcceptedConfidence = Boolean(
    activePrediction && activePrediction.confidence >= confidenceThreshold
  );

  const isSupportedDetection = isSupportedClass && isAcceptedConfidence;

  // Determine fine-grained Camera State
  let cameraState: CameraState = "idle";
  if (cameraError) cameraState = "camera-error";
  else if (apiError) cameraState = "api-error";
  else if (!isOpen) cameraState = "idle";
  else if (!isVideoReady) cameraState = "initializing";
  else if (isLoading) cameraState = "scanning";
  else if (activePrediction) {
    if (isSupportedDetection) cameraState = "supported";
    else if (isSupportedClass && !isAcceptedConfidence) cameraState = "low-confidence";
    else cameraState = "unknown";
  } else {
    cameraState = "ready";
  }

  const activeClassObj = isSupportedClass
    ? CLASS_CONFIG[activePrediction!.predicted_class as SupportedClass] || null
    : null;

  return (
    <div>
      {!isOpen ? (
        <Button
          variant="secondary"
          size="md"
          disabled={isLoading}
          onClick={() => startCameraStream(facingMode)}
          className="w-full sm:w-auto flex items-center gap-2"
        >
          <Camera className="h-4 w-4 text-eco-400" />
          Use Camera Scanner
        </Button>
      ) : (
        <div className="space-y-3 bg-slate-900 p-4 rounded-xl border border-slate-800 animate-in fade-in duration-200 shadow-2xl">
          {/* Top Control HUD: Target 5-Classes & Confidence Threshold Slider */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-[11px]">
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
              <span className="text-slate-400 font-semibold flex items-center gap-1 flex-shrink-0">
                <Sparkles className="h-3 w-3 text-eco-400" /> 5-Class Target:
              </span>
              {SUPPORTED_CLASSES.map((clsName) => {
                const config = CLASS_CONFIG[clsName as SupportedClass];
                const isActive = isSupportedDetection && activePrediction?.predicted_class.toLowerCase() === clsName.toLowerCase();
                return (
                  <span
                    key={clsName}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-medium transition-all ${
                      isActive
                        ? `${config.badgeBg} ring-1 ring-eco-400/50 scale-105 shadow-md`
                        : "bg-slate-900 text-slate-400 border border-slate-800"
                    }`}
                  >
                    <span>{config.icon}</span>
                    <span>{clsName}</span>
                    {isActive && <CheckCircle2 className="h-3 w-3 text-eco-400" />}
                  </span>
                );
              })}
            </div>

            {/* Configurable Threshold Slider (0.50 – 0.90, Step: 0.05, Default: 0.65) */}
            <div className="flex items-center gap-2 bg-slate-900 px-2.5 py-1 rounded border border-slate-800 flex-shrink-0 text-slate-300">
              <Sliders className="h-3.5 w-3.5 text-eco-400" />
              <span className="font-medium">Display Threshold:</span>
              <input
                type="range"
                min="0.50"
                max="0.90"
                step="0.05"
                value={confidenceThreshold}
                onChange={(e) => setConfidenceThreshold(parseFloat(e.target.value))}
                className="w-16 sm:w-20 h-1 accent-eco-400 cursor-pointer"
                title="Adjust frontend display threshold"
              />
              <span className="font-mono text-eco-400 font-bold w-9 text-right">
                {(confidenceThreshold * 100).toFixed(0)}%
              </span>
            </div>
          </div>

          {/* Main Video Viewport & YOLO-style Corner Bracket Overlay */}
          <div className="relative rounded-lg overflow-hidden border border-slate-700 bg-slate-950 max-w-md mx-auto aspect-video flex items-center justify-center">
            <video
              ref={setVideoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />

            {/* Initializing Spinner Overlay */}
            {!isVideoReady && (
              <div className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center gap-2 text-slate-400 text-xs">
                <div className="h-5 w-5 border-2 border-eco-500 border-t-transparent rounded-full animate-spin" />
                <span>Connecting live camera stream…</span>
              </div>
            )}

            {/* YOLO-style Corner Brackets & Laser Scan HUD */}
            {isVideoReady && (
              <div
                className={`absolute inset-0 border-2 m-4 sm:m-6 rounded-lg pointer-events-none flex flex-col items-center justify-between p-3 transition-all duration-300 ${
                  cameraState === "supported"
                    ? "border-eco-500/80 bg-eco-500/5 shadow-[inset_0_0_25px_rgba(34,197,94,0.25)]"
                    : cameraState === "low-confidence" || cameraState === "unknown"
                    ? "border-red-500/80 bg-red-500/5 shadow-[inset_0_0_25px_rgba(239,68,68,0.25)]"
                    : "border-slate-600/50"
                }`}
              >
                {/* HUD Top Bar: Stream Status & Flip Controls */}
                <div className="flex items-center justify-between w-full">
                  <span className="text-[10px] text-eco-400 font-mono uppercase bg-slate-950/90 px-2 py-0.5 rounded border border-eco-500/30 flex items-center gap-1">
                    <Radio className={`h-3 w-3 ${isLiveAutoScan ? "animate-pulse text-red-500" : "text-eco-400"}`} />
                    {isLiveAutoScan ? "LIVE SCANNING ACTIVE" : "CAMERA READY"}
                  </span>
                  <button
                    type="button"
                    onClick={toggleCamera}
                    className="pointer-events-auto p-1.5 rounded-lg bg-slate-950/90 hover:bg-slate-800 text-slate-300 border border-slate-700 text-xs flex items-center gap-1"
                    title="Switch Camera"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Flip Camera
                  </button>
                </div>

                {/* YOLO Corner Bracket Marks */}
                <div className={`absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 ${cameraState === "supported" ? "border-eco-400" : cameraState === "unknown" || cameraState === "low-confidence" ? "border-red-400" : "border-slate-400"}`} />
                <div className={`absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 ${cameraState === "supported" ? "border-eco-400" : cameraState === "unknown" || cameraState === "low-confidence" ? "border-red-400" : "border-slate-400"}`} />
                <div className={`absolute bottom-2 left-2 w-4 h-2 border-b-2 border-l-2 ${cameraState === "supported" ? "border-eco-400" : cameraState === "unknown" || cameraState === "low-confidence" ? "border-red-400" : "border-slate-400"}`} />
                <div className={`absolute bottom-2 right-2 w-4 h-2 border-b-2 border-r-2 ${cameraState === "supported" ? "border-eco-400" : cameraState === "unknown" || cameraState === "low-confidence" ? "border-red-400" : "border-slate-400"}`} />

                {/* Lightweight Laser Scan Line Animation during scanning */}
                {isLoading && (
                  <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-eco-400 to-transparent animate-pulse shadow-[0_0_8px_#22c55e]" />
                )}

                {/* Center Real-Time Prediction Overlay Banner */}
                {isTemporalAnalyzing ? (
                  <div className="bg-slate-950/90 border border-amber-500/50 px-3.5 py-1.5 rounded-xl text-center backdrop-blur-md">
                    <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5 justify-center">
                      <RefreshCw className="h-3.5 w-3.5 animate-spin text-amber-400" />
                      <span>Analyzing scene stability…</span>
                    </div>
                  </div>
                ) : cameraState === "supported" && activeClassObj ? (
                  <div className="bg-slate-950/95 border-2 border-eco-500/80 px-4 py-2 rounded-xl text-center backdrop-blur-md shadow-2xl animate-in zoom-in-95 duration-200">
                    <div className="text-[10px] text-eco-400 uppercase tracking-wider font-bold flex items-center justify-center gap-1">
                      <CheckCircle2 className="h-3 w-3 text-eco-400" /> ✓ SUPPORTED OBJECT
                    </div>
                    <div className="text-base font-bold flex items-center gap-2 justify-center mt-0.5" style={{ color: activeClassObj.color }}>
                      <span className="text-lg">{activeClassObj.symbol}</span>
                      <span>{activePrediction?.predicted_class}</span>
                      <span className="text-xs bg-slate-900 px-2 py-0.5 rounded border border-slate-700 text-slate-100 font-mono">
                        {((activePrediction?.confidence || 0) * 100).toFixed(1)}%
                      </span>
                    </div>
                    {activePrediction?.inference_path && (
                      <div className="text-[10px] text-slate-400 mt-1 flex items-center justify-center gap-1 font-mono">
                        {activePrediction.inference_path.toLowerCase() === "fast" ? (
                          <span className="text-eco-400 flex items-center gap-0.5"><Zap className="h-3 w-3" /> Fast Path</span>
                        ) : (
                          <span className="text-amber-400 flex items-center gap-0.5"><ShieldCheck className="h-3 w-3" /> Verification Path</span>
                        )}
                        {activePrediction.models_used?.[0] && <span>• {activePrediction.models_used[0]}</span>}
                      </div>
                    )}
                  </div>
                ) : cameraState === "low-confidence" ? (
                  <div className="bg-amber-950/90 border-2 border-amber-500/80 px-3.5 py-2 rounded-xl text-center backdrop-blur-md shadow-2xl animate-in zoom-in-95 duration-200">
                    <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5 justify-center">
                      <AlertTriangle className="h-4 w-4 text-amber-400" />
                      <span>Low Confidence ({( (activePrediction?.confidence || 0) * 100 ).toFixed(1)}%)</span>
                    </div>
                    <div className="text-[10px] text-slate-300 mt-0.5 font-mono">
                      Confidence &lt; Display Threshold ({(confidenceThreshold * 100).toFixed(0)}%)
                    </div>
                    <div className="text-[10px] text-amber-200/80 mt-1 italic">
                      Move object closer or improve lighting.
                    </div>
                  </div>
                ) : cameraState === "unknown" ? (
                  <div className="bg-red-950/90 border-2 border-red-500/80 px-3.5 py-2 rounded-xl text-center backdrop-blur-md shadow-2xl animate-in zoom-in-95 duration-200">
                    <div className="text-xs font-bold text-red-300 flex items-center gap-1.5 justify-center">
                      <AlertTriangle className="h-4 w-4 text-red-400 animate-bounce" />
                      <span>⚠️ এই Object টি নির্ধারিত 5টি ক্লাসের মধ্যে পড়ে না</span>
                    </div>
                    <div className="text-[10px] text-slate-300 mt-0.5">
                      This object does not confidently belong to the 5 supported waste classes.
                    </div>
                  </div>
                ) : (
                  <div className="text-[10px] text-slate-300 font-mono bg-slate-950/80 px-2.5 py-1 rounded border border-slate-800">
                    Place one waste item inside scan area
                  </div>
                )}
              </div>
            )}
          </div>

          {/* User Permission Error Handling Prompt */}
          {cameraError && (
            <div className="text-xs text-red-300 bg-red-950/50 p-3 rounded-lg border border-red-800/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-red-400 flex-shrink-0" />
                <span>{cameraError}</span>
              </div>
              <Button variant="secondary" size="sm" onClick={() => startCameraStream(facingMode)}>
                <RotateCcw className="h-3.5 w-3.5" /> Try Again
              </Button>
            </div>
          )}

          {/* User API Connection Error Handling Prompt */}
          {apiError && (
            <div className="text-xs text-amber-300 bg-amber-950/50 p-3 rounded-lg border border-amber-800/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-400 flex-shrink-0" />
                <span>Unable to connect to EcoVision AI. Please check your connection and try again.</span>
              </div>
              <Button variant="secondary" size="sm" onClick={() => capturePhoto(false)}>
                <RotateCcw className="h-3.5 w-3.5" /> Retry Connection
              </Button>
            </div>
          )}

          {/* Bottom Scanner Control Buttons */}
          <div className="flex flex-wrap items-center gap-2 justify-center pt-1">
            <Button
              variant="primary"
              size="sm"
              onClick={() => capturePhoto(true)}
              disabled={isLoading || !isVideoReady}
            >
              <Scan className="h-4 w-4" /> Single Frame Capture
            </Button>

            <Button
              variant={isLiveAutoScan ? "warning" : "secondary"}
              size="sm"
              disabled={!isVideoReady}
              onClick={() => setIsLiveAutoScan(!isLiveAutoScan)}
            >
              <Radio className={`h-3.5 w-3.5 ${isLiveAutoScan ? "animate-pulse" : ""}`} />
              {isLiveAutoScan ? "Pause Real-Time Stream" : "Start Real-Time Detection"}
            </Button>

            <Button variant="ghost" size="sm" onClick={closeCamera}>
              <X className="h-4 w-4" /> Close Camera
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}






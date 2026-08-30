import { useRef, useState } from "react";

/**
 * Upload-or-capture entry point for the "Application UI" layer.
 * Supports both a file picker and the device camera (getUserMedia).
 */
export default function ImageUploader({
  onImageSelected,
  sourceDomain,
  onSourceDomainChange,
  isLoading,
  imagePreviewUrl,
}) {
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (file) onImageSelected(file);
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onImageSelected(file);
  }

  async function openCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCameraOpen(true);
    } catch (err) {
      alert("Could not access the camera: " + err.message);
    }
  }

  function closeCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    setCameraOpen(false);
  }

  function capturePhoto() {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        const file = new File([blob], "camera-capture.jpg", { type: "image/jpeg" });
        onImageSelected(file);
        closeCamera();
      },
      "image/jpeg",
      0.92
    );
  }

  return (
    <div>
      {/* ── Upload card ── */}
      <div className="card" style={{ marginBottom: 0 }}>
        <div className="card-title">Image Input</div>

        {/* Drop zone */}
        <div
          id="upload-dropzone"
          className={`upload-zone ${dragOver ? "drag-over" : ""}`}
          role="button"
          tabIndex={0}
          aria-label="Click or drag an image file to upload"
          onClick={() => !isLoading && fileInputRef.current?.click()}
          onKeyDown={(e) => e.key === "Enter" && !isLoading && fileInputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          style={{ pointerEvents: isLoading ? "none" : "auto" }}
        >
          <span className="upload-icon" aria-hidden="true">
            {imagePreviewUrl ? "🖼️" : "📤"}
          </span>
          {imagePreviewUrl ? (
            <h3>Image selected — click to replace</h3>
          ) : (
            <>
              <h3>Drop your image here</h3>
              <p>or click to browse · JPEG, PNG, WEBP</p>
            </>
          )}
        </div>

        {/* Preview */}
        {imagePreviewUrl && (
          <div style={{ marginTop: 16 }}>
            <img
              src={imagePreviewUrl}
              alt="Selected upload preview"
              className="preview-img"
            />
          </div>
        )}

        {/* Controls row */}
        <div className="btn-row">
          <button
            id="upload-file-btn"
            className="btn btn-primary"
            disabled={isLoading}
            onClick={() => fileInputRef.current?.click()}
          >
            📁 Upload image
          </button>

          <button
            id="camera-toggle-btn"
            className={`btn ${cameraOpen ? "btn-danger" : "btn-secondary"}`}
            disabled={isLoading}
            onClick={cameraOpen ? closeCamera : openCamera}
          >
            {cameraOpen ? "✕ Close camera" : "📷 Use camera"}
          </button>

          <select
            id="domain-select"
            className="select-styled"
            value={sourceDomain}
            onChange={(e) => onSourceDomainChange(e.target.value)}
            aria-label="Select source domain"
          >
            <option value="unknown">🌐 Domain: Auto</option>
            <option value="bangladesh">🇧🇩 Domain: Bangladesh</option>
            <option value="international">🌍 Domain: International</option>
          </select>
        </div>

        {/* Camera view */}
        {cameraOpen && (
          <div className="camera-wrapper">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="camera-video"
              aria-label="Live camera feed"
            />
            <div className="btn-row">
              <button id="capture-btn" className="btn btn-primary" onClick={capturePhoto}>
                📸 Capture photo
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        id="file-input"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        style={{ display: "none" }}
        onChange={handleFileChange}
        aria-hidden="true"
      />
    </div>
  );
}

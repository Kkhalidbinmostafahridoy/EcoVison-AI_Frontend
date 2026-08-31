const STORAGE_KEY = "ecovision-settings";

export interface AppSettings {
  apiUrl: string;
  confidenceThreshold: number;
  maxFileSize: number;
  enableGradCam: boolean;
  enableNotifications: boolean;
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  // The audited runtime listens on 8001.  Port 8000 was previously used by
  // an older local backend and must not silently receive current UI traffic.
  apiUrl: import.meta.env.VITE_API_BASE_URL || "http://localhost:8001",
  confidenceThreshold: 90,
  maxFileSize: 10,
  enableGradCam: true,
  enableNotifications: false,
};

export function loadAppSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_APP_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    const migratedApiUrl = ["http://localhost:8000", "http://127.0.0.1:8000"].includes(parsed.apiUrl || "")
      ? DEFAULT_APP_SETTINGS.apiUrl
      : parsed.apiUrl;
    return { ...DEFAULT_APP_SETTINGS, ...parsed, apiUrl: migratedApiUrl || DEFAULT_APP_SETTINGS.apiUrl };
  } catch {
    return { ...DEFAULT_APP_SETTINGS };
  }
}

export function saveAppSettings(settings: AppSettings): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  window.dispatchEvent(new CustomEvent("ecovision-settings-changed"));
}

export function getApiBaseUrl(): string {
  const url = loadAppSettings().apiUrl || DEFAULT_APP_SETTINGS.apiUrl;
  return url.replace(/\/$/, "");
}

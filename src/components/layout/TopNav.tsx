import React, { FormEvent, useEffect, useState } from "react";
import { Recycle, Bell, Search, User, Menu, LogOut, Lock } from "lucide-react";
import { StatusIndicator } from "@/components/ui/StatusIndicator";
import { adminLogin, adminLogout, getHistory } from "@/api/client";
import { loadAppSettings } from "@/config/appSettings";

interface TopNavProps {
  isOperational?: boolean;
  onMobileMenuToggle?: () => void;
  isAdmin?: boolean;
  onAdminChange?: (isAdmin: boolean) => void;
  onSearch?: (query: string) => void;
}

export function TopNav({
  isOperational = true,
  onMobileMenuToggle,
  isAdmin = false,
  onAdminChange,
  onSearch,
}: TopNavProps) {
  const [searchValue, setSearchValue] = useState("");
  const [showLogin, setShowLogin] = useState(false);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const [lowConfidenceCount, setLowConfidenceCount] = useState(0);

  useEffect(() => {
    if (!loadAppSettings().enableNotifications) {
      setLowConfidenceCount(0);
      return;
    }
    getHistory(50)
      .then((items: any[]) => {
        const count = (items || []).filter((item) => (item.confidence ?? 0) < 0.9).length;
        setLowConfidenceCount(count);
      })
      .catch(() => setLowConfidenceCount(0));
  }, [isAdmin]);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError(null);
    try {
      await adminLogin(password);
      onAdminChange?.(true);
      setShowLogin(false);
      setPassword("");
    } catch (err: any) {
      setLoginError(err.message || "Invalid admin password");
    } finally {
      setIsLoggingIn(false);
    }
  }

  function handleLogout() {
    adminLogout();
    onAdminChange?.(false);
    setShowLogin(false);
  }

  function submitSearch() {
    onSearch?.(searchValue.trim());
  }

  const notificationsEnabled = loadAppSettings().enableNotifications;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            onClick={onMobileMenuToggle}
            className="md:hidden p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            aria-label="Toggle Navigation Menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <a href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-eco-500 to-emerald-700 text-white shadow-lg shadow-eco-500/20 group-hover:scale-105 transition-transform">
              <Recycle className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight bg-gradient-to-r from-slate-100 to-eco-400 bg-clip-text text-transparent">
                EcoVision AI
              </span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-eco-500/10 text-eco-400 border border-eco-500/20">
                Research v1.0
              </span>
            </div>
          </a>
        </div>

        <div className="hidden lg:flex items-center w-full max-w-sm mx-4">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") submitSearch();
              }}
              placeholder="Search history by class or ID..."
              className="w-full bg-slate-900/80 border border-slate-800 rounded-lg pl-9 pr-4 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-eco-500/50 focus:ring-1 focus:ring-eco-500/50"
            />
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <StatusIndicator isOperational={isOperational} />

          {isAdmin ? (
            <button
              onClick={handleLogout}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border bg-purple-500/10 text-purple-400 border-purple-500/30"
              title="Sign out of admin"
            >
              <LogOut className="h-3 w-3" />
              Admin
            </button>
          ) : (
            <button
              onClick={() => setShowLogin((open) => !open)}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200"
              title="Admin login"
            >
              <Lock className="h-3 w-3" />
              User
            </button>
          )}

          <div className="relative">
            <button
              className="relative p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              aria-label="View notifications"
              onClick={() => setShowNotifs((open) => !open)}
            >
              <Bell className="h-4 w-4" />
              {notificationsEnabled && lowConfidenceCount > 0 && (
                <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-eco-400" />
              )}
            </button>
            {showNotifs && (
              <div className="absolute right-0 mt-2 w-64 rounded-xl border border-slate-800 bg-slate-950 shadow-xl p-3 text-xs text-slate-300 z-50">
                {!notificationsEnabled ? (
                  <p>Notifications are off. Enable them in Settings.</p>
                ) : lowConfidenceCount === 0 ? (
                  <p>No low-confidence predictions in recent history.</p>
                ) : (
                  <p>
                    {lowConfidenceCount} recent prediction{lowConfidenceCount === 1 ? "" : "s"} below the 90% confidence gate.
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 border-l border-slate-800 pl-3 sm:pl-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-slate-300 border border-slate-700 text-xs font-semibold">
              <User className="h-4 w-4 text-eco-400" />
            </div>
          </div>
        </div>
      </div>

      {showLogin && !isAdmin && (
        <form
          onSubmit={handleLogin}
          className="absolute right-4 top-16 z-50 w-72 rounded-xl border border-slate-800 bg-slate-950 p-4 shadow-2xl space-y-3"
        >
          <p className="text-xs font-semibold text-slate-200">Admin login</p>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Admin password"
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-eco-500"
            autoFocus
          />
          {loginError && <p className="text-[11px] text-red-400">{loginError}</p>}
          <button
            type="submit"
            disabled={isLoggingIn || !password}
            className="w-full rounded-lg bg-eco-600 hover:bg-eco-500 disabled:opacity-50 text-white text-xs font-semibold py-2"
          >
            {isLoggingIn ? "Signing in…" : "Sign in"}
          </button>
        </form>
      )}
    </header>
  );
}

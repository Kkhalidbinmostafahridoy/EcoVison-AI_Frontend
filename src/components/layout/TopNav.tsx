import React from "react";
import { Recycle, Bell, Search, User, Menu } from "lucide-react";
import { StatusIndicator } from "@/components/ui/StatusIndicator";

interface TopNavProps {
  isOperational?: boolean;
  onMobileMenuToggle?: () => void;
  isAdmin?: boolean;
  onAdminToggle?: (isAdmin: boolean) => void;
}

export function TopNav({
  isOperational = true,
  onMobileMenuToggle,
  isAdmin = false,
  onAdminToggle,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6">
        {/* Left: Mobile menu toggle + Brand */}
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

        {/* Center: Search input */}
        <div className="hidden lg:flex items-center w-full max-w-sm mx-4">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search predictions, models, docs..."
              className="w-full bg-slate-900/80 border border-slate-800 rounded-lg pl-9 pr-4 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-eco-500/50 focus:ring-1 focus:ring-eco-500/50"
            />
          </div>
        </div>

        {/* Right: Operational Status + Admin switch + Profile */}
        <div className="flex items-center gap-3 sm:gap-4">
          <StatusIndicator isOperational={isOperational} />

          {/* Role Toggle Switch for Admin testing */}
          <button
            onClick={() => onAdminToggle && onAdminToggle(!isAdmin)}
            className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all ${
              isAdmin
                ? "bg-purple-500/10 text-purple-400 border-purple-500/30"
                : "bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200"
            }`}
            title="Toggle Admin View mode"
          >
            {isAdmin ? "Admin Role" : "User Role"}
          </button>

          <button
            className="relative p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            aria-label="View notifications"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-eco-400" />
          </button>

          <div className="flex items-center gap-2 border-l border-slate-800 pl-3 sm:pl-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-slate-300 border border-slate-700 text-xs font-semibold">
              <User className="h-4 w-4 text-eco-400" />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

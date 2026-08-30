import React from "react";
import { cn } from "@/lib/utils";

export interface StatusIndicatorProps {
  isOperational?: boolean;
  label?: string;
  className?: string;
}

export function StatusIndicator({
  isOperational = true,
  label,
  className,
}: StatusIndicatorProps) {
  return (
    <div className={cn("inline-flex items-center gap-2 text-xs font-medium px-2.5 py-1 rounded-full border bg-slate-900/60 border-slate-800", className)}>
      <span className="relative flex h-2 w-2">
        <span
          className={cn(
            "animate-ping absolute inline-flex h-full w-full rounded-full opacity-75",
            isOperational ? "bg-eco-400" : "bg-red-400"
          )}
        />
        <span
          className={cn(
            "relative inline-flex rounded-full h-2 w-2",
            isOperational ? "bg-eco-500" : "bg-red-500"
          )}
        />
      </span>
      <span className={isOperational ? "text-slate-300" : "text-red-400"}>
        {label || (isOperational ? "System Operational" : "Service Unavailable")}
      </span>
    </div>
  );
}

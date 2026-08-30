import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPercentage(val: number): string {
  return `${Math.round(val * 100)}%`;
}

export function formatMs(val: number): string {
  return `${Math.round(val)} ms`;
}

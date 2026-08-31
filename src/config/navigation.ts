import {
  LayoutDashboard,
  ScanLine,
  History,
  BarChart3,
  BrainCircuit,
  ShieldCheck,
  Activity,
  Boxes,
  GraduationCap,
  Settings,
  HelpCircle,
  LucideIcon,
} from "lucide-react";

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
  adminOnly?: boolean;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const NAVIGATION_CONFIG: NavSection[] = [
  {
    title: "MAIN MENU",
    items: [
      { id: "overview", label: "Overview", href: "/dashboard", icon: LayoutDashboard },
      { id: "predict", label: "Predict / Scan", href: "/predict", icon: ScanLine, badge: "AI" },
      { id: "history", label: "History", href: "/history", icon: History },
      { id: "analytics", label: "Analytics", href: "/analytics", icon: BarChart3, adminOnly: true },
      { id: "models", label: "Model Insights", href: "/models", icon: BrainCircuit },
    ],
  },
  {
    title: "ADMINISTRATION",
    items: [
      { id: "admin-overview", label: "Admin Overview", href: "/admin", icon: ShieldCheck, adminOnly: true },
      { id: "monitoring", label: "Monitoring", href: "/admin/monitoring", icon: Activity, adminOnly: true },
      { id: "model-registry", label: "Model Registry", href: "/admin/models", icon: Boxes, adminOnly: true },
      { id: "active-learning", label: "Active Learning", href: "/admin/active-learning", icon: GraduationCap, adminOnly: true },
    ],
  },
  {
    title: "SYSTEM",
    items: [
      { id: "settings", label: "Settings", href: "/settings", icon: Settings },
      { id: "help", label: "Help & Docs", href: "/help", icon: HelpCircle },
    ],
  },
];

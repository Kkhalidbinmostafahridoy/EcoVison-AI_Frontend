import React, { useState } from "react";
import { TopNav } from "./TopNav";
import { Sidebar } from "./Sidebar";

interface AppLayoutProps {
  children: React.ReactNode;
  currentTab: string;
  onSelectTab: (tabId: string) => void;
  isOperational?: boolean;
  isAdmin?: boolean;
  onAdminChange?: (isAdmin: boolean) => void;
  onSearch?: (query: string) => void;
}

export function AppLayout({
  children,
  currentTab,
  onSelectTab,
  isOperational = true,
  isAdmin = false,
  onAdminChange,
  onSearch,
}: AppLayoutProps) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-eco-500/20 selection:text-eco-300">
      {/* Top Navbar */}
      <TopNav
        isOperational={isOperational}
        onMobileMenuToggle={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        isAdmin={isAdmin}
        onAdminChange={onAdminChange}
        onSearch={onSearch}
      />

      {/* Main Container */}
      <div className="flex-1 flex w-full">
        {/* Persistent Desktop & Mobile Drawer Sidebar */}
        <Sidebar
          currentTab={currentTab}
          onSelectTab={onSelectTab}
          isAdmin={isAdmin}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          isMobileOpen={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
        />

        {/* Content Area */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

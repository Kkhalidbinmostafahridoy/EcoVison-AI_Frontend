import React from "react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { AdminStats } from "@/types/prediction";

interface AnalyticsChartsProps {
  stats: AdminStats | null;
}

const CLASS_COLORS: Record<string, string> = {
  Cardboard: "#f59e0b",
  Glass:     "#06b6d4",
  Metal:     "#3b82f6",
  Paper:     "#a855f7",
  Plastic:   "#22c55e",
};

export function AnalyticsCharts({ stats }: AnalyticsChartsProps) {
  if (!stats) {
    return (
      <Card className="p-8 text-center text-slate-400 text-xs">
        No analytics data available yet. Predictions will automatically populate statistics.
      </Card>
    );
  }

  const pieData = Object.entries(stats.class_distribution || {}).map(([name, value]) => ({
    name,
    value,
    color: CLASS_COLORS[name] || "#8b9bbf",
  }));

  const domainData = Object.entries(stats.domain_breakdown || {}).map(([domain, count]) => ({
    domain: domain.charAt(0).toUpperCase() + domain.slice(1),
    count,
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Waste Class Distribution Donut Chart */}
      <Card glow className="bg-slate-900/90 border-slate-800">
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-slate-200">
            Waste Category Distribution
          </CardTitle>
          <CardDescription>Breakdown across all 5 waste classes</CardDescription>
        </CardHeader>
        <div className="h-64 w-full flex items-center justify-center">
          {pieData.length > 0 && pieData.some((d) => d.value > 0) ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="#090d16" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-slate-950 border border-slate-800 p-2 rounded text-xs shadow-lg">
                          <div className="font-semibold text-slate-200">{data.name}</div>
                          <div className="text-eco-400">{data.value} samples</div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-xs text-slate-500">No predictions recorded yet.</div>
          )}
        </div>
      </Card>

      {/* Domain Breakdown Bar Chart */}
      <Card glow className="bg-slate-900/90 border-slate-800">
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-slate-200">
            Client Source Domain Volume
          </CardTitle>
          <CardDescription>Bangladesh vs. International domain tags</CardDescription>
        </CardHeader>
        <div className="h-64 w-full">
          {domainData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={domainData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <XAxis dataKey="domain" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-slate-950 border border-slate-800 p-2 rounded text-xs">
                          <span className="font-semibold text-slate-200">{data.domain}: </span>
                          <span className="text-blue-400 font-bold">{data.count} predictions</span>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-xs text-slate-500 text-center py-12">No domain telemetry available.</div>
          )}
        </div>
      </Card>
    </div>
  );
}

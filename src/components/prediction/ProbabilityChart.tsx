import React from "react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

interface ProbabilityChartProps {
  probabilities: Record<string, number> | null;
  predictedClass: string;
}

const CLASS_COLORS: Record<string, string> = {
  Cardboard: "#f59e0b", // Amber
  Glass:     "#06b6d4", // Cyan
  Metal:     "#3b82f6", // Blue
  Paper:     "#a855f7", // Purple
  Plastic:   "#22c55e", // Eco Green
};

export function ProbabilityChart({ probabilities, predictedClass }: ProbabilityChartProps) {
  if (!probabilities) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Class Probability Distribution</CardTitle>
        </CardHeader>
        <div className="text-xs text-slate-500 text-center py-6">
          No probability metrics available.
        </div>
      </Card>
    );
  }

  const chartData = Object.entries(probabilities)
    .sort(([, a], [, b]) => b - a)
    .map(([category, prob]) => ({
      category,
      percentage: Math.round(prob * 100),
      rawProb: prob,
      color: CLASS_COLORS[category] || "#8b9bbf",
    }));

  return (
    <Card glow className="bg-slate-900/90 border-slate-800">
      <CardHeader>
        <CardTitle className="text-sm font-semibold text-slate-200">
          Five-Class Probability Breakdown
        </CardTitle>
      </CardHeader>

      {/* Styled Recharts Visualization */}
      <div className="h-48 w-full mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 20, left: 30, bottom: 5 }}>
            <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fill: "#64748b", fontSize: 11 }} />
            <YAxis dataKey="category" type="category" tick={{ fill: "#94a3b8", fontSize: 12 }} width={75} />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="bg-slate-950 border border-slate-800 p-2 rounded-lg text-xs shadow-xl">
                      <div className="font-semibold text-slate-100">{data.category}</div>
                      <div className="text-eco-400 font-bold">{data.percentage}% Confidence</div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="percentage" radius={[0, 6, 6, 0]}>
              {chartData.map((entry) => (
                <Cell
                  key={entry.category}
                  fill={entry.color}
                  fillOpacity={entry.category === predictedClass ? 1 : 0.45}
                  stroke={entry.category === predictedClass ? "#ffffff" : "transparent"}
                  strokeWidth={entry.category === predictedClass ? 1.5 : 0}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Probability List view */}
      <div className="space-y-2 mt-4 pt-4 border-t border-slate-800/80">
        {chartData.map((item) => (
          <div key={item.category} className="flex items-center text-xs gap-3">
            <span className="w-20 font-medium text-slate-300 truncate">{item.category}</span>
            <div className="flex-1 h-2 bg-slate-950 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${item.percentage}%`,
                  backgroundColor: item.color,
                  opacity: item.category === predictedClass ? 1 : 0.5,
                }}
              />
            </div>
            <span className="w-10 text-right font-mono font-semibold text-slate-400">
              {item.percentage}%
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}

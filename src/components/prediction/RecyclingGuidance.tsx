import React from "react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { RecyclingRecommendation } from "@/types/prediction";
import { Recycle, Lightbulb, MapPin } from "lucide-react";

interface RecyclingGuidanceProps {
  recommendation: RecyclingRecommendation;
  predictedClass: string;
}

export function RecyclingGuidance({ recommendation, predictedClass }: RecyclingGuidanceProps) {
  return (
    <Card glow className="bg-gradient-to-br from-eco-950/40 via-slate-900 to-slate-900 border-eco-500/20">
      <CardHeader>
        <CardTitle className="text-sm font-semibold text-eco-400 flex items-center gap-2">
          <Recycle className="h-4 w-4" />
          Intelligent Recycling Guidance — {predictedClass}
        </CardTitle>
      </CardHeader>

      <div className="space-y-4">
        {/* Recommended Bin */}
        <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 flex items-center gap-3">
          <div className="text-2xl">{recommendation.bin.split(" ")[0]}</div>
          <div>
            <div className="text-xs text-slate-400 font-medium">Designated Bin / Channel</div>
            <div className="text-sm font-bold text-slate-100">{recommendation.bin}</div>
          </div>
        </div>

        {/* General Instruction */}
        <div className="text-xs text-slate-300 space-y-1 bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
          <div className="font-semibold text-slate-200">Recommended Steps:</div>
          <p className="leading-relaxed">{recommendation.general_instruction}</p>
        </div>

        {/* Bangladesh Local Context Note */}
        {recommendation.bangladesh_note && (
          <div className="flex items-start gap-2 text-xs bg-eco-500/10 p-3 rounded-lg border border-eco-500/20 text-eco-300">
            <MapPin className="h-4 w-4 text-eco-400 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="block text-eco-200 mb-0.5">Bangladesh Local Recycling Context:</strong>
              {recommendation.bangladesh_note}
            </div>
          </div>
        )}

        {/* Eco Tip */}
        <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-1">
          <Lightbulb className="h-3.5 w-3.5 text-amber-400 flex-shrink-0" />
          <span>Clean, separated materials are generally easier for local recycling systems to process.</span>
        </div>
      </div>
    </Card>
  );
}

import React from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Sparkles, ArrowRight, Zap, ShieldCheck, Eye, Recycle } from "lucide-react";

interface LandingHeroProps {
  onStartPredict: () => void;
  onExploreDashboard: () => void;
}

const FIVE_CLASSES = [
  { name: "Cardboard", icon: "📦", color: "text-amber-400", desc: "Flatten boxes & remove tape" },
  { name: "Glass", icon: "🟢", color: "text-cyan-400", desc: "Rinse containers & remove lids" },
  { name: "Metal", icon: "🔵", color: "text-blue-400", desc: "Crush aluminum & food cans" },
  { name: "Paper", icon: "📄", color: "text-purple-400", desc: "Keep dry & unlaminated" },
  { name: "Plastic", icon: "🟡", color: "text-eco-400", desc: "Rinse & check PET/HDPE codes" },
];

export function LandingHero({ onStartPredict, onExploreDashboard }: LandingHeroProps) {
  return (
    <div className="space-y-12 py-4">
      {/* Hero Section */}
      <div className="relative text-center space-y-6 max-w-3xl mx-auto pt-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-eco-500/10 border border-eco-500/20 text-eco-400 text-xs font-semibold uppercase tracking-widest">
          <Sparkles className="h-3.5 w-3.5" /> Next-Gen AI Waste Classification
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
          Understand Waste. <br />
          <span className="bg-gradient-to-r from-eco-400 via-emerald-300 to-teal-400 bg-clip-text text-transparent">
            Classify Smarter.
          </span>{" "}
          Recycle Better.
        </h1>

        <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto leading-relaxed">
          EcoVision AI combines confidence-gated cascade computer vision with Grad-CAM explainability to deliver instant, verifiable waste classification and localized recycling instructions.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button variant="primary" size="lg" onClick={onStartPredict}>
            Try AI Prediction <ArrowRight className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="lg" onClick={onExploreDashboard}>
            Explore Admin Dashboard
          </Button>
        </div>
      </div>

      {/* Five Classes Showcase Grid */}
      <div className="space-y-4">
        <div className="text-center text-xs font-bold uppercase tracking-wider text-slate-400">
          Supported Waste Categories
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {FIVE_CLASSES.map((cls) => (
            <Card key={cls.name} glow className="bg-slate-900/80 border-slate-800 p-4 text-center space-y-2">
              <div className="text-3xl">{cls.icon}</div>
              <div className={`text-sm font-bold ${cls.color}`}>{cls.name}</div>
              <div className="text-[11px] text-slate-400">{cls.desc}</div>
            </Card>
          ))}
        </div>
      </div>

      {/* How It Works Step Architecture */}
      <div className="space-y-4 pt-4 border-t border-slate-800">
        <div className="text-center text-xs font-bold uppercase tracking-wider text-slate-400">
          How EcoVision AI Works
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <Card className="bg-slate-900/60 border-slate-800 p-4 space-y-2 text-center">
            <div className="h-10 w-10 mx-auto rounded-full bg-slate-800 flex items-center justify-center text-eco-400 font-bold">1</div>
            <div className="text-xs font-bold text-slate-200">Image Capture</div>
            <p className="text-[11px] text-slate-400">Upload sample or use live camera feed.</p>
          </Card>

          <Card className="bg-slate-900/60 border-slate-800 p-4 space-y-2 text-center">
            <div className="h-10 w-10 mx-auto rounded-full bg-slate-800 flex items-center justify-center text-eco-400 font-bold">2</div>
            <div className="text-xs font-bold text-slate-200 flex items-center justify-center gap-1">
              <Zap className="h-3 w-3 text-eco-400" /> Fast Path Gate
            </div>
            <p className="text-[11px] text-slate-400">MobileNetV3 evaluates image at 90% confidence threshold.</p>
          </Card>

          <Card className="bg-slate-900/60 border-slate-800 p-4 space-y-2 text-center">
            <div className="h-10 w-10 mx-auto rounded-full bg-slate-800 flex items-center justify-center text-amber-400 font-bold">3</div>
            <div className="text-xs font-bold text-slate-200 flex items-center justify-center gap-1">
              <ShieldCheck className="h-3 w-3 text-amber-400" /> Verification Path
            </div>
            <p className="text-[11px] text-slate-400">DenseNet121 + ResNet50 ensemble executes if confidence &lt;90%.</p>
          </Card>

          <Card className="bg-slate-900/60 border-slate-800 p-4 space-y-2 text-center">
            <div className="h-10 w-10 mx-auto rounded-full bg-slate-800 flex items-center justify-center text-purple-400 font-bold">4</div>
            <div className="text-xs font-bold text-slate-200 flex items-center justify-center gap-1">
              <Eye className="h-3 w-3 text-purple-400" /> Grad-CAM & Recycling
            </div>
            <p className="text-[11px] text-slate-400">Heatmap visualization and localized recycling instructions.</p>
          </Card>
        </div>
      </div>
    </div>
  );
}

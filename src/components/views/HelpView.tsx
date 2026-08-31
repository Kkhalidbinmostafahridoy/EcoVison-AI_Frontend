import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import {
  HelpCircle, BookOpen, Recycle, Layers, ShieldCheck,
  ChevronDown, ChevronRight, Code2, ExternalLink, FlaskConical
} from "lucide-react";

interface AccordionItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: AccordionItem[] = [
  {
    id: "faq-1",
    question: "What is the 90% Confidence Gate?",
    answer:
      "The confidence gate is a threshold applied to the MobileNetV3-Large primary model's softmax output. If the highest class probability equals or exceeds 90%, the system returns the result immediately via the Fast Path. If it falls below 90%, the Verification Path is triggered, invoking the DenseNet121 + ResNet50 weighted ensemble.",
  },
  {
    id: "faq-2",
    question: "What is pHash deduplication?",
    answer:
      "Perceptual hashing (pHash) generates a compact fingerprint for each uploaded image based on visual similarity. If an incoming image's pHash matches a recently cached result within a configurable Hamming distance, the system returns the cached prediction without re-running inference — significantly reducing latency.",
  },
  {
    id: "faq-3",
    question: "How does Grad-CAM work in this platform?",
    answer:
      "Gradient-weighted Class Activation Mapping (Grad-CAM) computes the gradients of the predicted class score with respect to the final convolutional feature maps of the active model. These gradients are used to weight the spatial feature maps, producing a heatmap that highlights image regions most important to the classification decision.",
  },
  {
    id: "faq-4",
    question: "What is Active Learning and why is consent required?",
    answer:
      "Active Learning is the research process of using low-confidence samples to improve later model versions. In this web app, upload consent currently controls Cloudinary storage. The Human-in-the-Loop review page is a static UI demo and is not yet wired to a retraining dataset.",
  },
];

function AccordionRow({ item }: { item: AccordionItem }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-slate-800 rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-3 text-left text-xs font-semibold text-slate-200 bg-slate-900 hover:bg-slate-800/60 transition-colors"
      >
        <span>{item.question}</span>
        {open ? <ChevronDown className="h-4 w-4 text-eco-400 flex-shrink-0" /> : <ChevronRight className="h-4 w-4 text-slate-500 flex-shrink-0" />}
      </button>
      {open && (
        <div className="px-4 py-3 bg-slate-950 text-xs text-slate-400 leading-relaxed border-t border-slate-800 animate-in slide-in-from-top duration-200">
          {item.answer}
        </div>
      )}
    </div>
  );
}

export function HelpView() {
  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="pb-2 border-b border-slate-800/80">
        <h1 className="text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
          <HelpCircle className="h-6 w-6 text-eco-400" />
          Documentation & Research Guide
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Technical specifications, API contract reference, and waste classification taxonomy.
        </p>
      </div>

      {/* Quick Links */}
      <div className="flex flex-wrap gap-2">
        {[
          { label: "API Docs",    icon: <Code2 className="h-3.5 w-3.5" />,      href: "#" },
          { label: "Research Paper", icon: <FlaskConical className="h-3.5 w-3.5" />, href: "#" },
          { label: "GitHub Repo", icon: <ExternalLink className="h-3.5 w-3.5" />, href: "#" },
        ].map((link) => (
          <a
            key={link.label}
            href={link.href}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-eco-500/50 hover:text-eco-400 text-xs text-slate-300 font-medium transition-all"
          >
            {link.icon} {link.label}
            <ExternalLink className="h-2.5 w-2.5 text-slate-500" />
          </a>
        ))}
      </div>

      {/* Two-column top grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Taxonomy Card */}
        <Card glow className="bg-slate-900/90 border-slate-800">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <Recycle className="h-4 w-4 text-eco-400" /> Five-Class Waste Taxonomy
            </CardTitle>
          </CardHeader>
          <div className="space-y-2">
            {[
              { label: "Cardboard", desc: "Corrugated boxes, packaging cartons, shipping materials.", color: "#f59e0b", icon: "📦" },
              { label: "Glass",     desc: "Beverage bottles, jars, glass containers.",               color: "#06b6d4", icon: "🫙" },
              { label: "Metal",     desc: "Aluminium cans, tin food containers, ferrous scrap.",     color: "#3b82f6", icon: "🥫" },
              { label: "Paper",     desc: "Office paper, newspapers, magazines, printed documents.", color: "#a855f7", icon: "📄" },
              { label: "Plastic",   desc: "PET bottles, HDPE jugs, rigid plastic containers.",      color: "#22c55e", icon: "🧴" },
            ].map((cat) => (
              <div key={cat.label} className="flex items-start gap-3 p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs">
                <span className="text-base mt-0.5">{cat.icon}</span>
                <div>
                  <span className="font-bold" style={{ color: cat.color }}>{cat.label}: </span>
                  <span className="text-slate-400">{cat.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Pipeline Architecture Card */}
        <Card glow className="bg-slate-900/90 border-slate-800">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-amber-400" /> Cascade Architecture
            </CardTitle>
          </CardHeader>
          <div className="space-y-2">
            {[
              {
                step: "1",
                title: "Image Upload & pHash Check",
                desc: "Perceptual hash computed. If near-duplicate found in cache, return cached result immediately.",
                color: "text-blue-400",
              },
              {
                step: "2",
                title: "MobileNetV3-Large Primary Inference",
                desc: "Fast primary classifier produces softmax probabilities across 5 waste classes.",
                color: "text-eco-400",
              },
              {
                step: "3",
                title: "90% Confidence Gate",
                desc: "If max probability ≥ 90%, Fast Path result is returned instantly. Otherwise, proceed to verification.",
                color: "text-amber-400",
              },
              {
                step: "4",
                title: "DenseNet121 + ResNet50 Ensemble",
                desc: "Both models run in parallel. Weighted ensemble voting resolves the final prediction.",
                color: "text-purple-400",
              },
              {
                step: "5",
                title: "Grad-CAM Explainability",
                desc: "Heatmap generated on the winning model's final convolutional layer for result transparency.",
                color: "text-rose-400",
              },
            ].map((s) => (
              <div key={s.step} className="flex items-start gap-3 text-xs">
                <div className={`flex-shrink-0 h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold border ${s.color} border-current bg-current/10`}>
                  {s.step}
                </div>
                <div>
                  <div className={`font-semibold ${s.color}`}>{s.title}</div>
                  <div className="text-slate-500 leading-tight mt-0.5">{s.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Grad-CAM Explainability Section */}
      <Card glow className="bg-slate-900/90 border-slate-800">
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Layers className="h-4 w-4 text-blue-400" /> Explainability — Grad-CAM Spatial Attention
          </CardTitle>
          <CardDescription>
            Gradient-weighted Class Activation Mapping visualization methodology.
          </CardDescription>
        </CardHeader>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          {[
            { title: "Gradient Computation", desc: "Gradients of the target class logit with respect to the last convolutional feature maps are computed via backpropagation.", color: "border-eco-500/30 bg-eco-500/5" },
            { title: "Importance Weighting", desc: "Global average pooling of gradients produces importance weights α for each channel k of the feature map.", color: "border-blue-500/30 bg-blue-500/5" },
            { title: "Heatmap Generation", desc: "Weighted sum of feature maps followed by ReLU produces a coarse localization map, resized and overlaid on the input.", color: "border-purple-500/30 bg-purple-500/5" },
          ].map((block) => (
            <div key={block.title} className={`p-3 rounded-lg border ${block.color} space-y-1.5`}>
              <div className="font-semibold text-slate-200">{block.title}</div>
              <p className="text-slate-400 leading-relaxed">{block.desc}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* FAQ Accordion */}
      <Card className="bg-slate-900/90 border-slate-800">
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-eco-400" /> Frequently Asked Questions
          </CardTitle>
        </CardHeader>
        <div className="space-y-2">
          {FAQ_ITEMS.map((item) => (
            <AccordionRow key={item.id} item={item} />
          ))}
        </div>
      </Card>
    </div>
  );
}

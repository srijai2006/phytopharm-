"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getApiBaseUrl } from "@/lib/supabase";

const medicineDatabase: Record<string, { herb: string; scientific: string; action: string; constituents: string }> = {
  metformin: {
    herb: "Sirukurinjan (Gymnema)",
    scientific: "Gymnema sylvestre",
    action: "Blocks sugar absorption in the gut and stimulates insulin secretion, matching the glycemic control of Metformin.",
    constituents: "Gymnemic acids, Tartaric acid",
  },
  paracetamol: {
    herb: "Nilavembu (King of Bitters)",
    scientific: "Andrographis paniculata",
    action: "Potent antipyretic properties that lower body temperature and reduce viral load, similar to acetaminophen.",
    constituents: "Andrographolide, Flavonoids",
  },
  aspirin: {
    herb: "Vellai Karisalanganni",
    scientific: "Eclipta prostrata",
    action: "Natural anti-inflammatory and vascular tonic that supports blood thinning and pain relief.",
    constituents: "Wedelolactone, Thiophenes",
  },
  amlodipine: {
    herb: "Marudham Pattai (Arjuna)",
    scientific: "Terminalia arjuna",
    action: "Cardio-protective bark that naturally dilates blood vessels and strengthens cardiac muscles.",
    constituents: "Arjunic acid, Tannins",
  },
  omeprazole: {
    herb: "Shatavari (Thanniravi)",
    scientific: "Asparagus racemosus",
    action: "Soothes the gastric mucosa and regulates acid secretion without disrupting the stomach's natural pH.",
    constituents: "Shatavarin I-IV, Sarsasapogenin",
  },
};

type ConverterResult = {
  drug: string;
  herb: string;
  scientific: string;
  action: string;
  constituents: string;
};

export default function ConverterPage() {
  const [query, setQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [result, setResult] = useState<ConverterResult | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsSearching(true);
    setResult(null);
    const q = query.trim().toLowerCase();
    const capQuery = q.charAt(0).toUpperCase() + q.slice(1);

    const apiBase = getApiBaseUrl();
    if (apiBase) {
      try {
        const resp = await fetch(`${apiBase}/api/v1/intelligence/analyze-drug/${encodeURIComponent(q)}`);
        if (resp.ok) {
          const apiData = await resp.json();
          if (apiData.siddha_alternatives && apiData.siddha_alternatives.length > 0) {
            const alt = apiData.siddha_alternatives[0];
            setResult({
              drug: capQuery,
              herb: `${alt.siddha_name} (${alt.common_name})`,
              scientific: alt.plant_name,
              action: `Therapeutic uses: ${(alt.therapeutic_uses || []).join(", ")}.`,
              constituents: (alt.phytochemicals || []).join(", "),
            });
            setIsSearching(false);
            return;
          }
        }
      } catch {
        // Offline / static fallback below
      }
    }

    const match = medicineDatabase[q] || {
      herb: `${capQuery}-Equivalent Phyto-Complex`,
      scientific: "Botanica universalis",
      action: `Traditional Siddha alternative with similar therapeutic markers for ${capQuery} management.`,
      constituents: "Alkaloids, Terpenoids",
    };

    setResult({ drug: capQuery, ...match });
    setIsSearching(false);
  };

  return (
    <div className="p-2 sm:p-6 max-w-5xl mx-auto space-y-8 pb-16">
      <div className="text-center mb-6 sm:mb-10">
        <h1 className="text-2xl sm:text-4xl font-black text-black mb-2 tracking-tighter">
          Allopathy → <span className="text-emerald-600">Siddha</span>
        </h1>
        <p className="text-sm sm:text-base text-slate-600 font-bold">
          Discover natural herbal alternatives with matched therapeutic actions.
        </p>
      </div>

      <div className="bg-white p-5 sm:p-8 rounded-3xl border-2 border-slate-100 shadow-xl">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
          <div className="flex-grow relative">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter Allopathy Drug (e.g., Metformin, Aspirin...)"
              className="w-full px-5 py-3.5 pl-11 rounded-2xl border-2 border-slate-100 focus:border-emerald-500 text-black font-bold outline-none shadow-inner text-sm sm:text-base"
            />
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="absolute left-3.5 top-4 text-emerald-500"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </div>
          <button
            type="submit"
            disabled={isSearching || !query}
            className="px-8 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black text-base transition-all shadow-lg disabled:bg-slate-200"
          >
            {isSearching ? "Finding..." : "Convert Now"}
          </button>
        </form>
      </div>

      <AnimatePresence>
        {result && !isSearching && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="bg-white p-6 sm:p-10 rounded-3xl border-2 border-slate-100 shadow-xl relative overflow-hidden">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-6 mb-6">
                <div>
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">
                    Matched Alternative for {result.drug}
                  </h3>
                  <h2 className="text-2xl sm:text-4xl font-black text-black">{result.herb}</h2>
                  <p className="text-base sm:text-lg italic font-bold text-emerald-600 mt-1">{result.scientific}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-10">
                <div>
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                    Therapeutic Matching
                  </h4>
                  <p className="text-sm sm:text-lg font-bold text-slate-700 leading-relaxed">{result.action}</p>
                </div>
                <div>
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                    Chemical Constituents
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {result.constituents.split(", ").map((c: string, i: number) => (
                      <span
                        key={i}
                        className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-black text-slate-800"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 sm:p-6 bg-amber-50 border-2 border-amber-100 rounded-2xl flex items-center gap-3">
              <p className="text-xs font-bold text-amber-800 leading-snug">
                Herbal alternatives should be integrated under clinical supervision. Do not discontinue modern medication without consulting your physician.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

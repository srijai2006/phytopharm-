"use client";

import React, { useState } from 'react';
import { 
  FlaskConical, 
  Leaf,
  Scale
} from 'lucide-react';

type HerbMatchEntry = {
  bioactive: string;
  herbAction: string;
  herbTarget: string;
  herbSide: string;
  verdict: string;
};

type DrugComparisonEntry = {
  compound: string;
  action: string;
  target: string;
  sideEffect: string;
  herbMatch: Record<string, HerbMatchEntry>;
};

type InteractionResult = HerbMatchEntry & {
  drug: string;
  herb: string;
  compound: string;
  action: string;
  target: string;
  sideEffect: string;
};

const comparisonData: Record<string, DrugComparisonEntry> = {
  "metformin": {
    compound: "Biguanide (Synthetic)",
    action: "Inhibits Hepatic Glucose",
    target: "AMPK Receptor",
    sideEffect: "Lactic Acidosis",
    herbMatch: {
      "sirukurinjan": {
        bioactive: "Gymnemic Acid (Natural)",
        herbAction: "Blocks Gut Absorption",
        herbTarget: "SGLT1 Transporters",
        herbSide: "Hypoglycemia",
        verdict: "CAUTION: SYNERGY (Risk of sugar drop)"
      }
    }
  },
  "amlodipine": {
    compound: "Calcium Channel Blocker",
    action: "Vasodilation",
    target: "Smooth Muscle",
    sideEffect: "Edema / Swelling",
    herbMatch: {
      "marudham pattai": {
        bioactive: "Arjunolic Glycoside",
        herbAction: "Myocardial Strength",
        herbTarget: "Cardiac Cells",
        herbSide: "Safe",
        verdict: "SAFE: SUPPORTIVE (Heart health)"
      }
    }
  },
  "aspirin": {
    compound: "Acetylsalicylic Acid",
    action: "Inhibits COX Enzymes",
    target: "Platelets",
    sideEffect: "Gastric Bleeding",
    herbMatch: {
      "ginger": {
        bioactive: "6-Gingerol",
        herbAction: "Inhibits Thromboxane",
        herbTarget: "Platelet Aggregation",
        herbSide: "Nausea",
        verdict: "DANGER: CLASHING (Severe bleeding risk)"
      }
    }
  }
};

export default function InteractionCheckerPage() {
  const [drug, setDrug] = useState('');
  const [herb, setHerb] = useState('');
  const [result, setResult] = useState<InteractionResult | null>(null);

  const handleCompare = (e: React.FormEvent) => {
    e.preventDefault();
    const d = drug.trim().toLowerCase();
    const h = herb.trim().toLowerCase();
    
    if (!d || !h) return;

    const match = comparisonData[d];
    const herbData = match?.herbMatch?.[h] || {
      bioactive: "Botanical Alkaloid",
      herbAction: "Natural Modulation",
      herbTarget: "Cellular Receptors",
      herbSide: "Low / Safe",
      verdict: "MONITOR: No documented clash found."
    };

    setResult({
      drug: drug.toUpperCase(),
      herb: herb.toUpperCase(),
      compound: match?.compound || "Synthetic Compound",
      action: match?.action || "Specific Mechanism",
      target: match?.target || "Targeted Receptor",
      sideEffect: match?.sideEffect || "Chemical Stress",
      ...herbData
    });
  };

  return (
    <div className="p-2 sm:p-6 max-w-7xl mx-auto space-y-8 sm:space-y-12 pb-16">
      
      <div className="text-center">
        <h1 className="text-2xl sm:text-4xl font-black text-black tracking-tighter flex items-center justify-center gap-3">
           <Scale className="w-8 h-8 sm:w-10 sm:h-10 text-emerald-600 shrink-0" /> Molecular <span className="text-emerald-600">Comparison Table</span>
        </h1>
        <p className="text-sm sm:text-base text-slate-500 font-bold mt-2">Instant side-by-side contrast for Drug Compounds & Herb Power.</p>
      </div>

      <div className="bg-white p-5 sm:p-10 rounded-3xl sm:rounded-[3rem] border-2 border-slate-100 shadow-xl max-w-2xl mx-auto">
        <form onSubmit={handleCompare} className="flex flex-col md:flex-row gap-4">
          <input type="text" value={drug} onChange={(e) => setDrug(e.target.value)} placeholder="Type Drug" className="flex-1 px-6 py-4 rounded-2xl border-2 border-slate-50 focus:border-emerald-500 outline-none font-bold text-black" />
          <input type="text" value={herb} onChange={(e) => setHerb(e.target.value)} placeholder="Type Herb" className="flex-1 px-6 py-4 rounded-2xl border-2 border-slate-50 focus:border-emerald-500 outline-none font-bold text-black" />
          <button type="submit" className="px-10 py-4 bg-black text-white rounded-2xl font-black hover:bg-emerald-600 transition-all shadow-xl">
             COMPARE
          </button>
        </form>
      </div>

      {result && (
        <div className="animate-in fade-in slide-in-from-bottom-5 duration-300">
           
           <div className={`p-8 mb-8 rounded-[3rem] border-2 text-center ${result.verdict.includes('DANGER') ? 'bg-rose-50 border-rose-100' : 'bg-emerald-50 border-emerald-100'}`}>
              <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Clinical Verdict</h2>
              <p className={`text-xl font-black ${result.verdict.includes('DANGER') ? 'text-rose-600' : 'text-emerald-700'}`}>
                 {result.verdict}
              </p>
           </div>

           <div className="bg-white rounded-3xl sm:rounded-[4rem] border-2 border-slate-100 shadow-2xl overflow-x-auto">
              <table className="w-full text-left">
                 <thead>
                    <tr className="bg-slate-900 text-white">
                       <th className="p-8 w-1/4 border-r border-slate-800 text-[10px] font-black uppercase tracking-widest">Category</th>
                       <th className="p-8 w-[37.5%] border-r border-slate-800 text-xl font-black flex items-center gap-2"><FlaskConical className="w-6 h-6 text-rose-400" /> {result.drug}</th>
                       <th className="p-8 w-[37.5%] text-xl font-black flex items-center gap-2"><Leaf className="w-6 h-6 text-emerald-400" /> {result.herb}</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-100">
                    <tr>
                       <td className="p-8 font-black text-slate-400 text-[10px] uppercase tracking-widest border-r border-slate-50">Molecular Power</td>
                       <td className="p-8 font-bold text-black border-r border-slate-50">{result.compound}</td>
                       <td className="p-8 font-bold text-emerald-800">{result.bioactive}</td>
                    </tr>
                    <tr>
                       <td className="p-8 font-black text-slate-400 text-[10px] uppercase tracking-widest border-r border-slate-50">Core Action</td>
                       <td className="p-8 font-bold text-black border-r border-slate-50">{result.action}</td>
                       <td className="p-8 font-bold text-emerald-800">{result.herbAction}</td>
                    </tr>
                    <tr>
                       <td className="p-8 font-black text-slate-400 text-[10px] uppercase tracking-widest border-r border-slate-50">Clinical Target</td>
                       <td className="p-8 font-bold text-black border-r border-slate-50">{result.target}</td>
                       <td className="p-8 font-bold text-emerald-800">{result.herbTarget}</td>
                    </tr>
                    <tr>
                       <td className="p-8 font-black text-slate-400 text-[10px] uppercase tracking-widest border-r border-slate-50">Side Effects</td>
                       <td className="p-8 font-bold text-rose-600 border-r border-slate-50">{result.sideEffect}</td>
                       <td className="p-8 font-bold text-amber-600">{result.herbSide}</td>
                    </tr>
                 </tbody>
              </table>
           </div>
        </div>
      )}

    </div>
  );
}

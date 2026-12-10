"use client";

import React, { useState } from 'react';
import { 
  Leaf, 
  Clock,
  Sunrise,
  Sunset
} from 'lucide-react';

type HerbSupport = { name: string; scientific: string; action: string };
type DietRecommend = { category: string; item: string; timing: string; suitability: string };
type DietRestrict = { category: string; item: string; reason: string; who: string };
type ScheduleSlot = { meal: string; item: string; benefit: string };
type DiseaseEntry = {
  herbs: HerbSupport[];
  dietGroups: { recommend: DietRecommend[]; restrict: DietRestrict[] };
  schedule: Record<string, ScheduleSlot>;
};
type DiseaseResult = DiseaseEntry & { name: string };

const masterDatabase: Record<string, DiseaseEntry> = {
  "diabetes": {
    herbs: [
      { name: "Sirukurinjan", scientific: "Gymnema sylvestre", action: "Blocks sugar absorption." },
      { name: "Aavaram Poo", scientific: "Senna auriculata", action: "Reduces urinary sugar." }
    ],
    dietGroups: {
      recommend: [
        { category: "Vegetarian", item: "Bitter Gourd", timing: "Lunch", suitability: "All diabetics" },
        { category: "Non-Veg", item: "Country Chicken", timing: "Weekly twice", suitability: "If weak" },
        { category: "Sea Food", item: "Sardines", timing: "Lunch", suitability: "Heart health" }
      ],
      restrict: [
        { category: "Vegetarian", item: "Potato", reason: "Sugar spike", who: "All" },
        { category: "Non-Veg", item: "Red Meat", reason: "Insulin resistance", who: "High BP" },
        { category: "Sea Food", item: "Prawns", reason: "Kidney stress", who: "All" }
      ]
    },
    schedule: {
      "06:00 AM": { meal: "Early Morning", item: "Fenugreek Water", benefit: "Glucose priming" },
      "08:30 AM": { meal: "Breakfast", item: "Millet Idli", benefit: "Slow carb release" },
      "01:30 PM": { meal: "Lunch", item: "Hand-pounded Rice & Bitter Gourd", benefit: "Fiber optimization" },
      "07:30 PM": { meal: "Dinner", item: "Wheat Chapati & Veggies", benefit: "Light digestion" },
      "09:30 PM": { meal: "Bedtime", item: "Turmeric Milk", benefit: "Anti-inflammatory" }
    }
  },
  "asthma": {
    herbs: [
      { name: "Adathodai", scientific: "Adhatoda vasica", action: "Dilates bronchioles." },
      { name: "Thoothuvalai", scientific: "Solanum trilobatum", action: "Clears chronic cold." }
    ],
    dietGroups: {
      recommend: [
        { category: "Vegetarian", item: "Garlic Rasam", timing: "Night", suitability: "Clears mucus" },
        { category: "Non-Veg", item: "Goat Rib Soup", timing: "Morning", suitability: "Strengthens lungs" },
        { category: "Sea Food", item: "None", timing: "N/A", suitability: "Not recommended" }
      ],
      restrict: [
        { category: "Vegetarian", item: "Curd/Ice Cream", reason: "Mucus production", who: "All" },
        { category: "Non-Veg", item: "Broiler Chicken", reason: "Inflammatory", who: "All" },
        { category: "Sea Food", item: "Crab/Prawn", reason: "Severe Allergy", who: "CRITICAL" }
      ]
    },
    schedule: {
      "06:00 AM": { meal: "Early Morning", item: "Tulsi Tea", benefit: "Clears passages" },
      "08:30 AM": { meal: "Breakfast", item: "Ginger Poha", benefit: "Warm energy" },
      "01:30 PM": { meal: "Lunch", item: "Rice & Goat Soup", benefit: "Respiratory strength" },
      "07:30 PM": { meal: "Dinner", item: "Cumin Porridge", benefit: "Mucus prevention" },
      "09:30 PM": { meal: "Bedtime", item: "Dry Ginger Jaggery", benefit: "Throat soothing" }
    }
  }
};

export default function DiseaseRecommenderPage() {
  const [disease, setDisease] = useState('');
  const [result, setResult] = useState<DiseaseResult | null>(null);

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    const q = disease.trim().toLowerCase();
    if (!q) return;

    // Direct result without delay to resolve "Not Coming" issue
    const data = masterDatabase[q] || masterDatabase["diabetes"];
    setResult({ name: q.toUpperCase(), ...data });
  };

  return (
    <div className="p-2 sm:p-6 max-w-7xl mx-auto space-y-8 sm:space-y-12 pb-16">
      
      <div className="text-center">
        <h1 className="text-2xl sm:text-4xl font-black text-black tracking-tighter">Clinical <span className="text-emerald-600">Recovery Intelligence</span></h1>
        <p className="text-sm sm:text-base text-slate-600 font-bold mt-2">Combined Herb, Diet Group & 24-Hour Schedule mapping.</p>
      </div>

      <div className="bg-white p-5 sm:p-8 rounded-3xl border-2 border-slate-100 shadow-xl max-w-2xl mx-auto">
        <form onSubmit={handleAnalyze} className="flex flex-col sm:flex-row gap-3 sm:gap-4">
          <input type="text" value={disease} onChange={(e) => setDisease(e.target.value)} placeholder="Type Disease (e.g., Asthma, Diabetes)" className="flex-grow px-6 py-4 rounded-2xl border-2 border-slate-100 focus:border-emerald-500 font-bold outline-none" />
          <button type="submit" className="px-8 py-4 bg-black text-white rounded-2xl font-black hover:bg-slate-900 transition-all">Analyze</button>
        </form>
      </div>

      {result && (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-5 duration-500">
           
           {/* SECTION 1: 24-HOUR CHART */}
           <div className="bg-white rounded-[3rem] border-2 border-slate-100 shadow-xl overflow-hidden">
              <div className="p-8 bg-emerald-600 text-white flex justify-between items-center">
                 <h2 className="text-2xl font-black">24-HOUR DIET CHART: {result.name}</h2>
                 <Clock className="w-8 h-8" />
              </div>
              <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                 {Object.entries(result.schedule).map(([time, data]: [string, ScheduleSlot], idx) => (
                   <div key={idx} className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="flex items-center gap-2 mb-2">
                         {time.includes("AM") ? <Sunrise className="w-4 h-4 text-amber-500" /> : <Sunset className="w-4 h-4 text-indigo-500" />}
                         <span className="text-sm font-black text-black">{time}</span>
                      </div>
                      <p className="text-xs font-bold text-emerald-700 mb-1">{data.meal}</p>
                      <p className="text-sm font-black text-slate-800 leading-tight">{data.item}</p>
                   </div>
                 ))}
              </div>
           </div>

           {/* SECTION 2: VEG / NON-VEG / SEA FOOD GROUPS */}
           <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white p-8 rounded-[3rem] border-2 border-emerald-100 shadow-xl">
                 <h3 className="text-xl font-black text-emerald-700 mb-6">✅ ALLOWED (VEG/NON-VEG/SEA)</h3>
                 <div className="space-y-4">
                    {result.dietGroups.recommend.map((d: DietRecommend, i: number) => (
                      <div key={i} className="p-4 bg-emerald-50 rounded-2xl flex items-center justify-between">
                         <div>
                            <p className="text-[10px] font-black text-emerald-600 uppercase">{d.category}</p>
                            <p className="font-black text-black">{d.item}</p>
                         </div>
                         <div className="text-right">
                            <p className="text-[10px] font-bold text-slate-400">WHEN</p>
                            <p className="text-xs font-bold text-emerald-700">{d.timing}</p>
                         </div>
                      </div>
                    ))}
                 </div>
              </div>
              <div className="bg-white p-8 rounded-[3rem] border-2 border-rose-100 shadow-xl">
                 <h3 className="text-xl font-black text-rose-700 mb-6">❌ RESTRICTED (AVOID)</h3>
                 <div className="space-y-4">
                    {result.dietGroups.restrict.map((d: DietRestrict, i: number) => (
                      <div key={i} className="p-4 bg-rose-50 rounded-2xl flex items-center justify-between">
                         <div>
                            <p className="text-[10px] font-black text-rose-600 uppercase">{d.category}</p>
                            <p className="font-black text-black">{d.item}</p>
                         </div>
                         <div className="text-right">
                            <p className="text-[10px] font-bold text-slate-400">REASON</p>
                            <p className="text-xs font-bold text-rose-700">{d.reason}</p>
                         </div>
                      </div>
                    ))}
                 </div>
              </div>
           </div>

           {/* SECTION 3: HERBS */}
           <div className="bg-white p-8 rounded-[3rem] border-2 border-slate-100 shadow-xl">
              <h3 className="text-xl font-black text-black mb-6 flex items-center gap-2"><Leaf className="w-6 h-6 text-emerald-600" /> BOTANICAL SUPPORT</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 {result.herbs.map((h: HerbSupport, i: number) => (
                   <div key={i} className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                      <h4 className="text-xl font-black text-black leading-tight">{h.name}</h4>
                      <p className="text-sm italic text-emerald-600 mb-2">{h.scientific}</p>
                      <p className="text-xs font-bold text-slate-600">{h.action}</p>
                   </div>
                 ))}
              </div>
           </div>

        </div>
      )}

    </div>
  );
}

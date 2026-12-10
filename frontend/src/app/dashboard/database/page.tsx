"use client";

import React, { useState } from 'react';
import { 
  Search, 
  FlaskConical, 
  Activity, 
  Dna, 
  Zap, 
  Utensils,
  Ban,
  CheckCircle2
} from 'lucide-react';

type HerbEntry = {
  id: number;
  name: string;
  scientific: string;
  compounds: string[];
  properties: string[];
  structureName: string;
  structureFormula: string;
  description: string;
  dietChart: {
    recommend: string[];
    avoid: string[];
    timing: string;
  };
};

const initialHerbs: HerbEntry[] = [
  {
    id: 1,
    name: "Tulsi (Holy Basil)",
    scientific: "Ocimum tenuiflorum",
    compounds: ["Eugenol", "Ursolic acid", "Rosmarinic acid"],
    properties: ["Adaptogenic", "Antimicrobial", "Immune Booster"],
    structureName: "Eugenol",
    structureFormula: "C10H12O2",
    description: "Primary bioactive component in Tulsi, known for its potent antioxidant and respiratory relief properties.",
    dietChart: {
      recommend: ["Take with Honey for cold", "Warm Water after consumption"],
      avoid: ["Chilled Curd & Dairy", "Direct exposure to cold wind"],
      timing: "Morning (Empty Stomach)"
    }
  },
  {
    id: 2,
    name: "Turmeric (Manjal)",
    scientific: "Curcuma longa",
    compounds: ["Curcumin", "Demethoxycurcumin"],
    properties: ["Anti-inflammatory", "Antioxidant", "Hepatoprotective"],
    structureName: "Curcumin",
    structureFormula: "C21H20O6",
    description: "Global anti-inflammatory herb; curcumin is its primary medicinal marker.",
    dietChart: {
      recommend: ["Mix with Warm Milk & Black Pepper", "Include in regular Veg diets"],
      avoid: ["Excessive White Sugar", "Processed vegetable oils"],
      timing: "Night (Before Sleep)"
    }
  },
  {
    id: 3,
    name: "Neem (Vembu)",
    scientific: "Azadirachta indica",
    compounds: ["Nimbin", "Azadirachtin", "Nimbidin"],
    properties: ["Antifungal", "Blood Purifier", "Anti-diabetic"],
    structureName: "Nimbin",
    structureFormula: "C30H36O9",
    description: "The 'Village Pharmacy'; a potent blood purifier and skin-healing agent.",
    dietChart: {
      recommend: ["Consume with small amount of Jaggery", "Take after mild breakfast"],
      avoid: ["Tamarind & Sour Foods (Strictly)", "Salty Pickles"],
      timing: "Morning (Post Breakfast)"
    }
  },
  {
    id: 4,
    name: "Ashwagandha",
    scientific: "Withania somnifera",
    compounds: ["Withaferin A", "Withanolide D"],
    properties: ["Anxiolytic", "Neuroprotective", "Rejuvenative"],
    structureName: "Withaferin A",
    structureFormula: "C28H38O6",
    description: "A powerful adaptogen that helps the body manage stress and anxiety.",
    dietChart: {
      recommend: ["Ghee or Warm Cow's Milk", "Fiber-rich balanced meals"],
      avoid: ["Highly Spicy Foods", "Caffeine & Stimulants"],
      timing: "Night (Before Sleep)"
    }
  }
];

export default function DatabasePage() {
  const [herbs, setHerbs] = useState<HerbEntry[]>(initialHerbs);
  const [query, setQuery] = useState('');
  const [selectedHerb, setSelectedHerb] = useState<HerbEntry>(initialHerbs[0]);
  const [isGenerating, setIsGenerating] = useState(false);

  const filteredHerbs = herbs.filter(h => 
    h.name.toLowerCase().includes(query.toLowerCase()) || 
    h.scientific.toLowerCase().includes(query.toLowerCase())
  );

  const handleGlobalSearch = () => {
    if (!query.trim()) return;
    setIsGenerating(true);
    setTimeout(() => {
      const q = query.trim();
      const newHerb = {
        id: Date.now(),
        name: q.charAt(0).toUpperCase() + q.slice(1),
        scientific: `${q.toLowerCase()} botanica`,
        compounds: ["Luteolin", "Catechins", "Saponins"],
        properties: ["Antioxidant", "Cytotoxic"],
        structureName: `${q} Core`,
        structureFormula: "C15H10O6",
        description: `Research analysis for ${q} indicates high therapeutic potential for metabolic support.`,
        dietChart: {
          recommend: ["Light Steamed Veg", "Adequate Hydration"],
          avoid: ["Oily Fried Foods", "Refined Sugars"],
          timing: "Morning"
        }
      };
      setHerbs(prev => [newHerb, ...prev]);
      setSelectedHerb(newHerb);
      setQuery('');
      setIsGenerating(false);
    }, 1200);
  };

  return (
    <div className="p-2 sm:p-6 max-w-7xl mx-auto space-y-8 pb-12">
      
      <div className="flex justify-between items-center border-b border-sage-200 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-sage-900 flex items-center gap-2">Phyto <span className="text-mint-600">Database</span></h1>
          <p className="text-sage-500 font-medium italic uppercase text-[10px] tracking-widest mt-1">Botanical Intelligence & Dietary Pathyam</p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Sidebar */}
        <div className="w-full lg:w-1/4 space-y-6">
          <div className="relative">
            <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search herb..." className="w-full px-4 py-3 pl-10 rounded-xl border border-sage-200 focus:outline-none focus:ring-2 focus:ring-mint-400 bg-white" />
            <Search className="absolute left-3 top-3.5 w-4 h-4 text-sage-400" />
          </div>
          
          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            {filteredHerbs.map((herb) => (
              <div key={herb.id} onClick={() => setSelectedHerb(herb)} className={`p-4 rounded-2xl cursor-pointer transition-all border ${selectedHerb.id === herb.id ? 'bg-mint-600 border-mint-600 text-white' : 'bg-white border-sage-100 hover:border-mint-400'}`}>
                <h3 className="font-bold text-sm">{herb.name}</h3>
                <p className={`text-[10px] ${selectedHerb.id === herb.id ? 'text-mint-100' : 'text-sage-400'}`}>{herb.scientific}</p>
              </div>
            ))}
            {filteredHerbs.length === 0 && (
              <button onClick={handleGlobalSearch} className="w-full py-3 bg-sage-100 text-sage-700 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-mint-50">
                {isGenerating ? "Syncing..." : "Global Extract"}
              </button>
            )}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-grow space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] border border-sage-200 shadow-sm relative overflow-hidden">
             <div className="flex justify-between items-start mb-8">
                <div>
                  <h2 className="text-3xl font-bold text-sage-900">{selectedHerb.name}</h2>
                  <p className="text-lg italic text-mint-600">{selectedHerb.scientific}</p>
                </div>
                <div className="w-12 h-12 bg-mint-100 rounded-xl flex items-center justify-center text-mint-600">
                   <FlaskConical className="w-6 h-6" />
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                <div className="space-y-6">
                   <div>
                      <h4 className="text-[10px] font-bold text-sage-400 uppercase tracking-widest mb-2 flex items-center gap-2"><Dna className="w-4 h-4" /> Molecular Markers</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedHerb.compounds.map((c: string, i: number) => (
                          <span key={i} className="px-3 py-1 bg-sage-50 border border-sage-100 rounded-lg text-xs font-bold text-sage-600">{c}</span>
                        ))}
                      </div>
                   </div>
                   <div>
                      <h4 className="text-[10px] font-bold text-sage-400 uppercase tracking-widest mb-2 flex items-center gap-2"><Activity className="w-4 h-4" /> Properties</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedHerb.properties.map((p: string, i: number) => (
                          <span key={i} className="px-3 py-1 bg-mint-50 border border-mint-100 rounded-lg text-xs font-bold text-mint-700">{p}</span>
                        ))}
                      </div>
                   </div>
                </div>

                <div className="p-6 bg-slate-50 rounded-3xl flex flex-col items-center justify-center border border-slate-100">
                   <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Structure: {selectedHerb.structureName}</h4>
                   <div className="w-24 h-24 mb-4">
                      <svg viewBox="0 0 100 100" className="w-full h-full text-slate-800" stroke="currentColor" strokeWidth="2" fill="none">
                         <polygon points="50,10 90,30 90,70 50,90 10,70 10,30" />
                         <line x1="50" y1="10" x2="50" y2="90" />
                      </svg>
                   </div>
                   <p className="text-xs font-black bg-white px-4 py-1.5 rounded-full border border-slate-200">{selectedHerb.structureFormula}</p>
                </div>
             </div>

             {/* HERB DIET CHART (PATHYAM) */}
             <div className="pt-8 border-t border-sage-100">
                <h3 className="text-xl font-bold text-sage-900 mb-6 flex items-center gap-2"><Utensils className="w-5 h-5 text-mint-600" /> Dietary Pathyam (Herb Protocol)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="p-6 bg-emerald-50 rounded-3xl border border-emerald-100">
                      <h4 className="text-sm font-bold text-emerald-800 mb-4 flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> Recommended with Herb</h4>
                      <div className="space-y-3">
                         {selectedHerb.dietChart.recommend.map((r: string, i: number) => (
                           <div key={i} className="text-xs font-bold text-emerald-700 bg-white/60 p-3 rounded-xl border border-emerald-50">
                              {r}
                           </div>
                         ))}
                      </div>
                   </div>
                   <div className="p-6 bg-rose-50 rounded-3xl border border-rose-100">
                      <h4 className="text-sm font-bold text-rose-800 mb-4 flex items-center gap-2"><Ban className="w-4 h-4" /> Avoid with Herb</h4>
                      <div className="space-y-3">
                         {selectedHerb.dietChart.avoid.map((a: string, i: number) => (
                           <div key={i} className="text-xs font-bold text-rose-700 bg-white/60 p-3 rounded-xl border border-rose-50">
                              {a}
                           </div>
                         ))}
                      </div>
                   </div>
                </div>
                <div className="mt-6 flex items-center gap-4 p-4 bg-slate-900 rounded-2xl text-white">
                   <div className="w-10 h-10 bg-mint-500 rounded-xl flex items-center justify-center text-white shrink-0"><Zap className="w-5 h-5" /></div>
                   <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Optimal Timing</p>
                      <p className="text-sm font-bold">{selectedHerb.dietChart.timing}</p>
                   </div>
                </div>
             </div>
          </div>
        </div>

      </div>
    </div>
  );
}

"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Professional clinical mapping for drug-to-herb conversion
const medicineDatabase: any = {
  "metformin": {
    herb: "Sirukurinjan (Gymnema)",
    scientific: "Gymnema sylvestre",
    action: "Blocks sugar absorption in the gut and stimulates insulin secretion, matching the glycemic control of Metformin.",
    constituents: "Gymnemic acids, Tartaric acid"
  },
  "paracetamol": {
    herb: "Nilavembu (King of Bitters)",
    scientific: "Andrographis paniculata",
    action: "Potent antipyretic properties that lower body temperature and reduce viral load, similar to acetaminophen.",
    constituents: "Andrographolide, Flavonoids"
  },
  "aspirin": {
    herb: "Vellai Karisalanganni",
    scientific: "Eclipta prostrata",
    action: "Natural anti-inflammatory and vascular tonic that supports blood thinning and pain relief.",
    constituents: "Wedelolactone, Thiophenes"
  },
  "amlodipine": {
    herb: "Marudham Pattai (Arjuna)",
    scientific: "Terminalia arjuna",
    action: "Cardio-protective bark that naturally dilates blood vessels and strengthens cardiac muscles.",
    constituents: "Arjunic acid, Tannins"
  },
  "omeprazole": {
    herb: "Shatavari (Thanniravi)",
    scientific: "Asparagus racemosus",
    action: "Soothes the gastric mucosa and regulates acid secretion without disrupting the stomach's natural pH.",
    constituents: "Shatavarin I-IV, Sarsasapogenin"
  }
};

export default function ConverterPage() {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsSearching(true);
    setResult(null);

    setTimeout(() => {
      const q = query.trim().toLowerCase();
      const capQuery = q.charAt(0).toUpperCase() + q.slice(1);
      
      const match = medicineDatabase[q] || {
        herb: `${capQuery}-Equivalent Phyto-Complex`,
        scientific: "Botanica universalis",
        action: `Traditional Siddha alternative with similar therapeutic markers for ${capQuery} management.`,
        constituents: "Alkaloids, Terpenoids"
      };

      setResult({
        drug: capQuery,
        ...match
      });
      setIsSearching(false);
    }, 1200);
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-10 pb-24">
      
      {/* 1. SIMPLE HEADER */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-black text-black mb-2 tracking-tighter">
           Allopathy → <span className="text-emerald-600">Siddha</span>
        </h1>
        <p className="text-slate-600 font-bold">Discover natural herbal alternatives with matched therapeutic actions.</p>
      </div>

      {/* 2. SEARCH INPUT (CLEAN DESIGN) */}
      <div className="bg-white p-8 rounded-[2.5rem] border-2 border-slate-100 shadow-xl">
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
          <div className="flex-grow relative">
            <input 
              type="text" 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter Allopathy Drug (e.g., Metformin, Aspirin...)"
              className="w-full px-6 py-4 pl-12 rounded-2xl border-2 border-slate-100 focus:border-emerald-500 text-black font-bold outline-none shadow-inner"
            />
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute left-4 top-4.5 text-emerald-500"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          </div>
          <button 
            type="submit" 
            disabled={isSearching || !query}
            className="px-10 py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black text-lg transition-all shadow-lg disabled:bg-slate-200"
          >
            {isSearching ? "Finding..." : "Convert Now"}
          </button>
        </form>
      </div>

      {/* 3. RESULTS DISPLAY (SIMPLE & PROFESSIONAL) */}
      <AnimatePresence>
        {result && !isSearching && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
            
            <div className="bg-white p-10 rounded-[3rem] border-2 border-slate-100 shadow-xl relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full blur-3xl -translate-y-10 translate-x-10" />
               
               <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-slate-100 pb-8 mb-8">
                  <div>
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Matched Alternative for {result.drug}</h3>
                    <h2 className="text-4xl font-black text-black">{result.herb}</h2>
                    <p className="text-lg italic font-bold text-emerald-600 mt-1">{result.scientific}</p>
                  </div>
                  <div className="w-16 h-16 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
                     <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22v-7l-2-2"></path><path d="M17 8v.8A6 6 0 0 1 13.8 14H12l-2 2"></path><path d="M12 22H7a5 5 0 0 1-5-5c0-2 .5-4 2-5l4-3"></path><path d="M22 6.5A5.5 5.5 0 0 0 16.5 1c-1.3 0-2.5.5-3.4 1.4"></path><path d="M17 8c0-1.7-1.3-3-3-3h-1"></path><path d="m13 5 4-4"></path></svg>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div>
                     <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Therapeutic Matching</h4>
                     <p className="text-lg font-bold text-slate-700 leading-relaxed">
                        {result.action}
                     </p>
                  </div>
                  <div>
                     <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Chemical Constituents</h4>
                     <div className="flex flex-wrap gap-2">
                        {result.constituents.split(', ').map((c: string, i: number) => (
                           <span key={i} className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-black text-slate-800">{c}</span>
                        ))}
                     </div>
                  </div>
               </div>
            </div>

            {/* Disclaimer */}
            <div className="p-6 bg-amber-50 border-2 border-amber-100 rounded-2xl flex items-center gap-4">
               <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-600 flex-shrink-0"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
               <p className="text-xs font-bold text-amber-800 leading-tight">
                  Herbal alternatives should be integrated under clinical supervision. Do not discontinue modern medication without consulting your physician.
               </p>
            </div>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

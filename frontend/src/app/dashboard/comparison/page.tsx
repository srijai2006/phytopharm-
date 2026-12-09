"use client";

import React, { useState } from 'react';
import { Pill, Leaf, Utensils, Ban, ChevronRight, Info, Activity, ShieldCheck, Zap, Heart } from 'lucide-react';
import { motion } from 'framer-motion';

const comparisonData = [
  { label: "Action Speed", modern: 90, herbal: 40, icon: Zap },
  { label: "Safety Profile", modern: 45, herbal: 95, icon: ShieldCheck },
  { label: "Holistic Approach", modern: 30, herbal: 98, icon: Heart },
  { label: "Target Precision", modern: 95, herbal: 55, icon: Activity },
  { label: "Long-term Efficacy", modern: 60, herbal: 90, icon: Info },
];

const dietData = {
  general: {
    eat: [
      { item: "Bottle Gourd & Snake Gourd", reason: "Easy to digest and cooling for the body" },
      { item: "Pomegranate & Papaya", reason: "Rich in antioxidants and supports blood health" },
      { item: "Buttermilk (Diluted)", reason: "Probiotic and neutralizes internal heat" },
      { item: "Warm Water", reason: "Enhances absorption of herbal medicines" },
      { item: "Leafy Greens (Except Agathi)", reason: "Essential minerals without interfering with herbs" }
    ],
    avoid: [
      { item: "Tamarind & Sour Foods", reason: "Neutralizes the alkaline potency of Siddha medicines" },
      { item: "Agathi (Sesbania Grandiflora)", reason: "Directly counteracts the effect of many herbs" },
      { item: "Excess Salt & Spices", reason: "May cause inflammation or reduce herb efficacy" },
      { item: "Tobacco & Alcohol", reason: "Strictly prohibited as they damage the liver pathway" },
      { item: "Curd & Heavy Dairy", reason: "May slow down digestion and medicine metabolism" }
    ]
  }
};

export default function ComparisonPage() {
  const [selectedCategory, setSelectedCategory] = useState('general');

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-20">
      <header className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-mint-100 text-mint-700 rounded-full text-sm font-bold tracking-wide border border-mint-200">
          <Activity className="w-4 h-4" />
          INTEGRATIVE HEALTH ANALYSIS
        </div>
        <h1 className="text-4xl font-extrabold text-sage-900 tracking-tight">
          Medicine Comparison & <span className="text-mint-600">Dietary Care</span>
        </h1>
        <p className="text-sage-600 max-w-2xl mx-auto text-lg leading-relaxed">
          Understanding the synergistic differences between modern pharmacology and traditional Siddha medicine, 
          along with essential dietary guidelines for optimal recovery.
        </p>
      </header>

      {/* Comparison Chart Section */}
      <section className="glass rounded-[2rem] p-10 border border-sage-200/50 shadow-xl overflow-hidden relative">
        <div className="absolute top-0 right-0 p-8 opacity-5">
           <Pill className="w-64 h-64 text-sage-900" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8 relative z-10">
            <div>
              <h2 className="text-2xl font-bold text-sage-900 mb-2">Therapeutic Index Comparison</h2>
              <p className="text-sage-600">A visual breakdown of how Allopathic and Siddha systems compare across key metrics.</p>
            </div>

            <div className="space-y-6">
              {comparisonData.map((item, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between items-center text-sm font-bold text-sage-700 uppercase tracking-wider">
                    <span className="flex items-center gap-2">
                      <item.icon className="w-4 h-4 text-mint-600" />
                      {item.label}
                    </span>
                  </div>
                  <div className="h-4 w-full bg-sage-100 rounded-full overflow-hidden flex">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${item.modern}%` }}
                      transition={{ duration: 1, delay: idx * 0.1 }}
                      className="h-full bg-blue-500 relative group"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/20"></div>
                    </motion.div>
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${item.herbal}%` }}
                      transition={{ duration: 1, delay: idx * 0.1 }}
                      className="h-full bg-mint-500 relative"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/20"></div>
                    </motion.div>
                  </div>
                </div>
              ))}
              
              <div className="flex gap-6 pt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  <span className="text-xs font-bold text-sage-600 uppercase">Modern (Allopathy)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-mint-500"></div>
                  <span className="text-xs font-bold text-sage-600 uppercase">Herbal (Siddha)</span>
                </div>
              </div>
            </div>
          </div>

          <div className="glass bg-white/40 p-8 rounded-3xl border border-sage-200/50 space-y-6">
            <div className="p-4 bg-white rounded-2xl border border-sage-100 shadow-sm">
              <h3 className="font-bold text-blue-700 mb-2 flex items-center gap-2">
                <Pill className="w-4 h-4" /> Modern Medicine
              </h3>
              <p className="text-sm text-sage-700 leading-relaxed">
                Focuses on symptomatic relief and specific pathogen/receptor targeting. Characterized by rapid action but higher potential for systemic side effects and drug dependency.
              </p>
            </div>
            <div className="p-4 bg-white rounded-2xl border border-sage-100 shadow-sm">
              <h3 className="font-bold text-mint-700 mb-2 flex items-center gap-2">
                <Leaf className="w-4 h-4" /> Siddha Medicine
              </h3>
              <p className="text-sm text-sage-700 leading-relaxed">
                A holistic system (96 principles) that treats the root cause by balancing the three humors (Vadham, Pitham, Kapham). Slower action but highly biocompatible and safe for long-term use.
              </p>
            </div>
            <div className="mt-4 p-4 bg-amber-50 rounded-2xl border border-amber-100">
               <div className="flex gap-3">
                 <Info className="w-5 h-5 text-amber-600 flex-shrink-0" />
                 <p className="text-xs text-amber-800 font-medium">
                   <strong>Pro Tip:</strong> Integrative therapy often works best when modern medicine handles acute emergencies while Siddha provides long-term restorative care.
                 </p>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dietary Chart Section */}
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-sage-900">Siddha Dietary Regimen</h2>
            <p className="text-sage-600">"Pathyam" - The essential discipline to maximize herbal efficacy.</p>
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-mint-600 text-white rounded-xl text-sm font-bold shadow-md shadow-mint-500/20">General Pathyam</button>
            <button className="px-4 py-2 bg-white text-sage-600 rounded-xl text-sm font-bold border border-sage-200 hover:bg-sage-50">Disease Specific</button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* TO EAT CARD */}
          <motion.div 
            whileHover={{ y: -5 }}
            className="glass rounded-[2.5rem] p-8 border border-emerald-200 bg-gradient-to-br from-white to-emerald-50/30 shadow-lg relative overflow-hidden"
          >
            <div className="flex items-center gap-4 mb-8">
              <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600 shadow-inner">
                <Utensils className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-emerald-900">What to Eat</h3>
                <p className="text-emerald-700/70 text-sm font-medium">Enhances Medicinal Potency</p>
              </div>
            </div>

            <div className="space-y-4">
              {dietData.general.eat.map((item, idx) => (
                <div key={idx} className="group p-4 bg-white/60 hover:bg-white rounded-2xl border border-emerald-100/50 transition-all flex gap-4">
                  <div className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0 mt-1">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-emerald-900 text-sm">{item.item}</h4>
                    <p className="text-xs text-emerald-700/80 mt-1">{item.reason}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* TO AVOID CARD */}
          <motion.div 
            whileHover={{ y: -5 }}
            className="glass rounded-[2.5rem] p-8 border border-rose-200 bg-gradient-to-br from-white to-rose-50/30 shadow-lg relative overflow-hidden"
          >
            <div className="flex items-center gap-4 mb-8">
              <div className="w-14 h-14 bg-rose-100 rounded-2xl flex items-center justify-center text-rose-600 shadow-inner">
                <Ban className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-rose-900">What to Avoid</h3>
                <p className="text-rose-700/70 text-sm font-medium">Neutralizes Medicinal Potency</p>
              </div>
            </div>

            <div className="space-y-4">
              {dietData.general.avoid.map((item, idx) => (
                <div key={idx} className="group p-4 bg-white/60 hover:bg-white rounded-2xl border border-rose-100/50 transition-all flex gap-4">
                  <div className="w-6 h-6 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center flex-shrink-0 mt-1">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-rose-900 text-sm">{item.item}</h4>
                    <p className="text-xs text-rose-700/80 mt-1">{item.reason}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        <div className="glass p-6 rounded-3xl border border-sage-200 bg-white/40 text-center">
          <p className="text-sage-600 text-sm flex items-center justify-center gap-2">
            <ShieldCheck className="w-4 h-4 text-mint-600" />
            Note: These are general guidelines. Always consult with a certified Siddha practitioner for specific conditions like 
            Pitham-related disorders or chronic ailments.
          </p>
        </div>
      </div>
    </div>
  );
}

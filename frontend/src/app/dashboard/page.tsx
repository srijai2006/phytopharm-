"use client";

import React from 'react';
import { 
  User, 
  Pill, 
  FileSearch, 
  ShieldCheck, 
  Stethoscope, 
  Database,
  ChevronRight,
  TrendingUp,
  Clock,
  LayoutDashboard
} from 'lucide-react';
import Link from 'next/link';

const modules = [
  {
    title: "User Profile",
    description: "Manage clinical data and Siddha history.",
    icon: <User className="w-8 h-8" />,
    href: "/dashboard/profile",
    color: "bg-blue-50 text-blue-600",
    border: "border-blue-100",
    shadow: "shadow-blue-500/10"
  },
  {
    title: "Allopathy Converter",
    description: "Find natural alternatives for modern drugs.",
    icon: <Pill className="w-8 h-8" />,
    href: "/dashboard/converter",
    color: "bg-emerald-50 text-emerald-600",
    border: "border-emerald-100",
    shadow: "shadow-emerald-500/10"
  },
  {
    title: "Prescription Scanner",
    description: "AI-powered botanical extraction from reports.",
    icon: <FileSearch className="w-8 h-8" />,
    href: "/dashboard/scanner",
    color: "bg-rose-50 text-rose-600",
    border: "border-rose-100",
    shadow: "shadow-rose-500/10"
  },
  {
    title: "Interaction Checker",
    description: "Safety analysis for drug-herb protocols.",
    icon: <ShieldCheck className="w-8 h-8" />,
    href: "/dashboard/interaction-checker",
    color: "bg-amber-50 text-amber-600",
    border: "border-amber-100",
    shadow: "shadow-amber-500/10"
  },
  {
    title: "Disease Recommender",
    description: "Botanical mapping for health conditions.",
    icon: <Stethoscope className="w-8 h-8" />,
    href: "/dashboard/disease-recommender",
    color: "bg-emerald-50 text-emerald-600",
    border: "border-emerald-100",
    shadow: "shadow-emerald-500/10"
  },
  {
    title: "Phyto Database",
    description: "Comprehensive medicinal plant archives.",
    icon: <Database className="w-8 h-8" />,
    href: "/dashboard/database",
    color: "bg-indigo-50 text-indigo-600",
    border: "border-indigo-100",
    shadow: "shadow-indigo-500/10"
  }
];

export default function DashboardPage() {
  return (
    <div className="space-y-12 pb-24">
      
      {/* 1. PROFESSIONAL WELCOME (HIGH VISIBILITY) */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b-2 border-slate-100 pb-10">
        <div>
          <h1 className="text-6xl font-black tracking-tighter text-black leading-none">
            Hello, <span className="text-emerald-600">User</span>
          </h1>
          <p className="text-2xl font-bold text-slate-700 mt-4 tracking-tight">
             Welcome back to the <span className="text-black underline decoration-emerald-500 decoration-4 underline-offset-4">PhytoPharm Intelligence Portal.</span>
          </p>
        </div>
        <div className="flex items-center gap-4 bg-white p-4 rounded-[2rem] border-2 border-slate-100 shadow-xl">
           <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 shadow-inner">
              <Clock className="w-8 h-8" />
           </div>
           <div className="pr-6">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Current Session</p>
              <p className="text-xl font-black text-black">Live Analysis Active</p>
           </div>
        </div>
      </div>

      {/* 2. MODULE GRID (BOLD & CLEAR) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {modules.map((module, idx) => (
          <Link href={module.href} key={idx}>
            <div className={`p-10 rounded-[3.5rem] bg-white border-2 ${module.border} hover:border-emerald-400 hover:shadow-2xl transition-all group cursor-pointer h-full flex flex-col justify-between shadow-sm relative overflow-hidden`}>
               <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full blur-3xl -translate-y-10 translate-x-10 opacity-0 group-hover:opacity-100 transition-opacity" />
               <div className="relative z-10">
                  <div className={`w-16 h-16 ${module.color} rounded-[1.5rem] flex items-center justify-center mb-8 shadow-lg group-hover:scale-110 transition-transform`}>
                    {module.icon}
                  </div>
                  <h3 className="text-3xl font-black text-black mb-3 tracking-tighter">{module.title}</h3>
                  <p className="text-lg font-bold text-slate-600 leading-tight mb-8">{module.description}</p>
               </div>
               <div className="relative z-10 flex items-center text-emerald-600 font-black text-sm uppercase tracking-widest">
                  Open Module <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-2 transition-transform" />
               </div>
            </div>
          </Link>
        ))}
      </div>

      {/* 3. INSIGHTS SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-6">
         <div className="p-12 rounded-[4rem] bg-slate-900 text-white flex flex-col md:flex-row justify-between items-center gap-10 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-emerald-600/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10 space-y-6">
               <div>
                  <h3 className="text-4xl font-black tracking-tighter mb-2">Research Archive</h3>
                  <p className="text-slate-400 font-bold text-lg leading-snug">Global botanical intelligence and clinical datasets.</p>
               </div>
               <button className="px-10 py-4 bg-white text-black rounded-2xl font-black text-lg hover:bg-emerald-500 hover:text-white transition-all shadow-xl">Explore Insights</button>
            </div>
            <TrendingUp className="w-40 h-40 text-emerald-500/20 relative z-10 group-hover:scale-110 transition-transform" />
         </div>

         <div className="p-12 rounded-[4rem] bg-white border-2 border-slate-100 flex flex-col md:flex-row items-center gap-10 shadow-xl hover:shadow-2xl transition-all">
            <div className="w-28 h-28 bg-amber-50 rounded-[2rem] flex items-center justify-center text-amber-500 shadow-inner shrink-0">
               <ShieldCheck className="w-14 h-14" />
            </div>
            <div>
               <h4 className="text-3xl font-black text-black mb-2 tracking-tighter">Clinical Safety Vault</h4>
               <p className="text-lg font-bold text-slate-600 leading-tight">
                  IMPPAT and DrugBank protocols are protecting your herbal medicine interactions.
               </p>
            </div>
         </div>
      </div>

    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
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
} from "lucide-react";
import Link from "next/link";

const modules = [
  {
    title: "User Profile",
    description: "Manage clinical data and Siddha history.",
    icon: <User className="w-7 h-7 sm:w-8 sm:h-8" />,
    href: "/dashboard/profile",
    color: "bg-blue-50 text-blue-600",
    border: "border-blue-100",
  },
  {
    title: "Allopathy Converter",
    description: "Find natural alternatives for modern drugs.",
    icon: <Pill className="w-7 h-7 sm:w-8 sm:h-8" />,
    href: "/dashboard/converter",
    color: "bg-emerald-50 text-emerald-600",
    border: "border-emerald-100",
  },
  {
    title: "Prescription Scanner",
    description: "AI-powered botanical extraction from reports.",
    icon: <FileSearch className="w-7 h-7 sm:w-8 sm:h-8" />,
    href: "/dashboard/scanner",
    color: "bg-rose-50 text-rose-600",
    border: "border-rose-100",
  },
  {
    title: "Interaction Checker",
    description: "Safety analysis for drug-herb protocols.",
    icon: <ShieldCheck className="w-7 h-7 sm:w-8 sm:h-8" />,
    href: "/dashboard/interaction-checker",
    color: "bg-amber-50 text-amber-600",
    border: "border-amber-100",
  },
  {
    title: "Disease Recommender",
    description: "Botanical mapping for health conditions.",
    icon: <Stethoscope className="w-7 h-7 sm:w-8 sm:h-8" />,
    href: "/dashboard/disease-recommender",
    color: "bg-emerald-50 text-emerald-600",
    border: "border-emerald-100",
  },
  {
    title: "Phyto Database",
    description: "Comprehensive medicinal plant archives.",
    icon: <Database className="w-7 h-7 sm:w-8 sm:h-8" />,
    href: "/dashboard/database",
    color: "bg-indigo-50 text-indigo-600",
    border: "border-indigo-100",
  },
];

export default function DashboardPage() {
  const [displayName, setDisplayName] = useState("User");

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const session = localStorage.getItem("siddha_user_session");
        if (session) {
          const parsed = JSON.parse(session);
          if (parsed.username) setDisplayName(parsed.username);
        }
      } catch {
        // ignore
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="space-y-8 sm:space-y-12 pb-10">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b-2 border-slate-100 pb-8">
        <div>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tighter text-black leading-none">
            Hello, <span className="text-emerald-600">{displayName}</span>
          </h1>
          <p className="text-base sm:text-xl lg:text-2xl font-bold text-slate-700 mt-3 tracking-tight">
            Welcome back to the{" "}
            <span className="text-black underline decoration-emerald-500 decoration-4 underline-offset-4">
              PhytoPharm Intelligence Portal.
            </span>
          </p>
        </div>
        <div className="flex items-center gap-4 bg-white p-3.5 sm:p-4 rounded-3xl border-2 border-slate-100 shadow-lg w-full md:w-auto">
          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 shadow-inner shrink-0">
            <Clock className="w-7 h-7 sm:w-8 sm:h-8" />
          </div>
          <div className="pr-2 sm:pr-4">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
              Current Session
            </p>
            <p className="text-base sm:text-xl font-black text-black">Live Analysis Active</p>
          </div>
        </div>
      </div>

      {/* Module Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8">
        {modules.map((module, idx) => (
          <Link href={module.href} key={idx} className="block h-full">
            <div
              className={`p-6 sm:p-8 lg:p-10 rounded-3xl sm:rounded-[3rem] bg-white border-2 ${module.border} hover:border-emerald-400 hover:shadow-2xl transition-all group cursor-pointer h-full flex flex-col justify-between shadow-sm relative overflow-hidden`}
            >
              <div className="relative z-10">
                <div
                  className={`w-14 h-14 sm:w-16 sm:h-16 ${module.color} rounded-2xl flex items-center justify-center mb-6 shadow-md group-hover:scale-110 transition-transform`}
                >
                  {module.icon}
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-black mb-2 tracking-tighter">
                  {module.title}
                </h3>
                <p className="text-sm sm:text-base font-bold text-slate-600 leading-snug mb-6">
                  {module.description}
                </p>
              </div>
              <div className="relative z-10 flex items-center text-emerald-600 font-black text-xs sm:text-sm uppercase tracking-widest">
                Open Module <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-2 transition-transform" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Insights Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 pt-2">
        <div className="p-6 sm:p-10 rounded-3xl sm:rounded-[3.5rem] bg-slate-900 text-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 shadow-2xl relative overflow-hidden group">
          <div className="relative z-10 space-y-5">
            <div>
              <h3 className="text-2xl sm:text-4xl font-black tracking-tighter mb-2">Research Archive</h3>
              <p className="text-slate-400 font-bold text-sm sm:text-lg leading-snug">
                Global botanical intelligence and clinical datasets.
              </p>
            </div>
            <Link
              href="/dashboard/research"
              className="inline-block px-7 py-3.5 bg-white text-black rounded-2xl font-black text-sm sm:text-base hover:bg-emerald-500 hover:text-white transition-all shadow-xl"
            >
              Explore Insights
            </Link>
          </div>
          <TrendingUp className="w-24 h-24 sm:w-36 sm:h-36 text-emerald-500/20 relative z-10 shrink-0" />
        </div>

        <div className="p-6 sm:p-10 rounded-3xl sm:rounded-[3.5rem] bg-white border-2 border-slate-100 flex flex-col sm:flex-row items-start sm:items-center gap-6 shadow-xl">
          <div className="w-20 h-20 sm:w-24 sm:h-24 bg-amber-50 rounded-3xl flex items-center justify-center text-amber-500 shadow-inner shrink-0">
            <ShieldCheck className="w-10 h-10 sm:w-12 sm:h-12" />
          </div>
          <div>
            <h4 className="text-2xl sm:text-3xl font-black text-black mb-2 tracking-tighter">
              Clinical Safety Vault
            </h4>
            <p className="text-sm sm:text-lg font-bold text-slate-600 leading-snug">
              IMPPAT and DrugBank protocols are protecting your herbal medicine interactions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

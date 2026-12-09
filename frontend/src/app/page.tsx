"use client";

import { motion } from "framer-motion";
import { Leaf, User, Lock, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function LoginPage() {
  const [showLogin, setShowLogin] = useState(false);

  return (
    <main className="min-h-screen flex items-center justify-center relative overflow-hidden bg-sage-50">
      
      {/* Subtle Herbal Background Pattern */}
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none" 
           style={{
             backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M54.627 0l.83.83-53.8 53.8-.83-.83L54.627 0zM29.627 0l.83.83-28.8 28.8-.83-.83L29.627 0zM4.627 0l.83.83-3.8 3.8-.83-.83L4.627 0zM59.627 25l.83.83-33.8 33.8-.83-.83L59.627 25zM59.627 50l.83.83-8.8 8.8-.83-.83L59.627 50z' fill='%23a0bfa0' fill-opacity='0.4' fill-rule='evenodd'/%3E%3C/svg%3E")`
           }}>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="z-10 w-full max-w-md p-8 sm:p-10 bg-white/80 backdrop-blur-xl border border-sage-200 rounded-[2.5rem] shadow-[0_20px_60px_-15px_rgba(45,67,45,0.1)] m-4"
      >
        {/* Logo & Branding */}
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="w-14 h-14 bg-mint-100 rounded-full flex items-center justify-center mb-4 shadow-sm border border-mint-200">
            <Leaf className="w-7 h-7 text-mint-600" />
          </div>
          <h1 className="text-2xl font-bold text-sage-900 tracking-tight">Siddha Botanical Intelligence</h1>
          <p className="text-sage-500 text-sm mt-2 font-medium">Ancient Siddha Wisdom Powered by Modern AI.</p>
        </div>

        {/* Primary CTA - Enter as Guest */}
        <Link 
          href="/dashboard" 
          className="w-full flex justify-center items-center gap-3 py-4 px-6 rounded-2xl text-lg font-bold text-white bg-mint-600 hover:bg-mint-700 shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 mb-6 group"
        >
          <Leaf className="w-5 h-5" />
          Enter Platform
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </Link>

        <p className="text-center text-xs text-sage-400 mb-6">No account required — explore the full platform instantly</p>

        {/* Divider */}
        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-sage-200"></div>
          </div>
          <div className="relative flex justify-center">
            <button 
              onClick={() => setShowLogin(!showLogin)}
              className="bg-white px-4 text-sm text-sage-400 hover:text-mint-600 transition-colors font-medium"
            >
              {showLogin ? "▲ Hide Login" : "▼ Sign in to save your data"}
            </button>
          </div>
        </div>

        {/* Optional Login Form */}
        {showLogin && (
          <motion.form 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4" 
            onSubmit={(e) => e.preventDefault()}
          >
            <div className="space-y-1">
              <label className="text-sm font-medium text-sage-700 ml-1">Username</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-sage-400" />
                </div>
                <input 
                  type="text" 
                  className="block w-full pl-11 pr-4 py-3 bg-sage-50 border border-sage-200 rounded-xl focus:ring-2 focus:ring-mint-500 focus:border-mint-500 transition-colors text-sage-900 placeholder-sage-400" 
                  placeholder="Enter your username"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-sage-700 ml-1">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-sage-400" />
                </div>
                <input 
                  type="password" 
                  className="block w-full pl-11 pr-4 py-3 bg-sage-50 border border-sage-200 rounded-xl focus:ring-2 focus:ring-mint-500 focus:border-mint-500 transition-colors text-sage-900 placeholder-sage-400" 
                  placeholder="Enter your password"
                />
              </div>
            </div>

            <Link href="/dashboard" className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-base font-semibold text-white bg-sage-800 hover:bg-sage-900 transition-all mt-2">
              Login & Enter
            </Link>
          </motion.form>
        )}

      </motion.div>
    </main>
  );
}

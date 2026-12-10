"use client";

import { motion } from "framer-motion";
import { Leaf, User, Lock, Mail, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signInUser, registerUser } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [showLogin, setShowLogin] = useState(false);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    if (!email.trim() || !password.trim()) {
      setStatusMsg({ type: "error", text: "Please enter both email and password." });
      return;
    }
    if (mode === "register" && (!username.trim() || password.length < 6)) {
      setStatusMsg({ type: "error", text: "Enter a username and a password of at least 6 characters." });
      return;
    }

    setLoading(true);
    try {
      if (mode === "login") {
        const res = await signInUser(email.trim(), password);
        if (!res.ok) {
          setStatusMsg({ type: "error", text: res.error || "Invalid credentials." });
          setLoading(false);
          return;
        }
        setStatusMsg({ type: "success", text: `Welcome back, ${res.username}! Redirecting...` });
        router.push("/dashboard");
      } else {
        const res = await registerUser(username.trim(), email.trim(), password);
        if (!res.ok) {
          setStatusMsg({ type: "error", text: res.error || "Registration failed." });
          setLoading(false);
          return;
        }
        if (res.needsConfirmation) {
          setStatusMsg({
            type: "success",
            text: "Account created! Check your email to confirm, or click Enter Platform to explore now.",
          });
          setLoading(false);
        } else {
          setStatusMsg({ type: "success", text: "Account created! Redirecting to dashboard..." });
          router.push("/dashboard");
        }
      }
    } catch {
      setStatusMsg({ type: "error", text: "Authentication service unavailable." });
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center relative overflow-hidden bg-sage-50 px-4 py-8">
      {/* Subtle Herbal Background Pattern */}
      <div
        className="absolute inset-0 z-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M54.627 0l.83.83-53.8 53.8-.83-.83L54.627 0zM29.627 0l.83.83-28.8 28.8-.83-.83L29.627 0zM4.627 0l.83.83-3.8 3.8-.83-.83L4.627 0zM59.627 25l.83.83-33.8 33.8-.83-.83L59.627 25zM59.627 50l.83.83-8.8 8.8-.83-.83L59.627 50z' fill='%23a0bfa0' fill-opacity='0.4' fill-rule='evenodd'/%3E%3C/svg%3E")`,
        }}
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="z-10 w-full max-w-md p-6 sm:p-10 bg-white/85 backdrop-blur-xl border border-sage-200 rounded-[2rem] sm:rounded-[2.5rem] shadow-[0_20px_60px_-15px_rgba(45,67,45,0.12)]"
      >
        {/* Logo & Branding */}
        <div className="flex flex-col items-center mb-7 text-center">
          <div className="w-14 h-14 bg-mint-100 rounded-full flex items-center justify-center mb-4 shadow-sm border border-mint-200">
            <Leaf className="w-7 h-7 text-mint-600" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-sage-900 tracking-tight">
            Siddha Botanical Intelligence
          </h1>
          <p className="text-sage-500 text-sm mt-2 font-medium">
            Ancient Siddha Wisdom Powered by Modern AI.
          </p>
        </div>

        {/* Primary CTA - Enter as Guest */}
        <Link
          href="/dashboard"
          data-testid="enter-platform-btn"
          className="w-full flex justify-center items-center gap-3 py-4 px-6 rounded-2xl text-base sm:text-lg font-bold text-white bg-mint-600 hover:bg-mint-700 shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 mb-5 group min-h-[52px]"
        >
          <Leaf className="w-5 h-5" />
          Enter Platform
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </Link>

        <p className="text-center text-xs text-sage-500 mb-6">
          No account required — explore the full platform instantly
        </p>

        {/* Divider */}
        <div className="relative mb-5">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-sage-200" />
          </div>
          <div className="relative flex justify-center">
            <button
              type="button"
              data-testid="toggle-auth-btn"
              onClick={() => setShowLogin(!showLogin)}
              className="bg-white px-4 py-1 text-sm text-sage-600 hover:text-mint-600 transition-colors font-semibold rounded-full border border-sage-100"
            >
              {showLogin ? "Hide Account Form" : "Sign in or Register to sync data"}
            </button>
          </div>
        </div>

        {/* Supabase / Auth Form */}
        {showLogin && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="grid grid-cols-2 gap-2 p-1 bg-sage-100 rounded-xl">
              <button
                type="button"
                data-testid="tab-signin"
                onClick={() => {
                  setMode("login");
                  setStatusMsg(null);
                }}
                className={`py-2 rounded-lg text-sm font-bold transition-all ${
                  mode === "login" ? "bg-white text-sage-900 shadow-sm" : "text-sage-600"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                data-testid="tab-register"
                onClick={() => {
                  setMode("register");
                  setStatusMsg(null);
                }}
                className={`py-2 rounded-lg text-sm font-bold transition-all ${
                  mode === "register" ? "bg-white text-sage-900 shadow-sm" : "text-sage-600"
                }`}
              >
                Create Account
              </button>
            </div>

            {statusMsg && (
              <div
                role="alert"
                className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                  statusMsg.type === "error"
                    ? "bg-red-50 text-red-700 border border-red-200"
                    : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                }`}
              >
                {statusMsg.type === "error" ? (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                )}
                <span>{statusMsg.text}</span>
              </div>
            )}

            <form className="space-y-4" onSubmit={handleAuthSubmit}>
              {mode === "register" && (
                <div className="space-y-1">
                  <label htmlFor="auth-username" className="text-sm font-medium text-sage-700 ml-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-sage-400" />
                    </div>
                    <input
                      id="auth-username"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="block w-full pl-11 pr-4 py-3 bg-sage-50 border border-sage-200 rounded-xl focus:ring-2 focus:ring-mint-500 focus:border-mint-500 transition-colors text-sage-900 placeholder-sage-400"
                      placeholder="Enter your name"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label htmlFor="auth-email" className="text-sm font-medium text-sage-700 ml-1">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-sage-400" />
                  </div>
                  <input
                    id="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-11 pr-4 py-3 bg-sage-50 border border-sage-200 rounded-xl focus:ring-2 focus:ring-mint-500 focus:border-mint-500 transition-colors text-sage-900 placeholder-sage-400"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="auth-password" className="text-sm font-medium text-sage-700 ml-1">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-sage-400" />
                  </div>
                  <input
                    id="auth-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-11 pr-4 py-3 bg-sage-50 border border-sage-200 rounded-xl focus:ring-2 focus:ring-mint-500 focus:border-mint-500 transition-colors text-sage-900 placeholder-sage-400"
                    placeholder="Enter your password"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                data-testid="auth-submit-btn"
                className="w-full flex justify-center items-center py-3.5 px-4 rounded-xl shadow-sm text-base font-semibold text-white bg-sage-800 hover:bg-sage-900 disabled:bg-sage-400 transition-all mt-2 min-h-[48px]"
              >
                {loading
                  ? "Connecting..."
                  : mode === "login"
                  ? "Login & Enter"
                  : "Create Account & Enter"}
              </button>
            </form>
          </motion.div>
        )}
      </motion.div>
    </main>
  );
}

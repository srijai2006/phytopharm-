"use client";

import {
  Leaf,
  LayoutDashboard,
  Search,
  FileScan,
  MessageSquareHeart,
  Stethoscope,
  LogOut,
  User,
  Activity,
  ShieldCheck,
  Archive,
  Menu,
  X,
  Scale,
  Microscope,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { signOutUser, getSupabaseClient } from "@/lib/supabase";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "User Profile", href: "/dashboard/profile", icon: User },
  { name: "Allopathy Converter", href: "/dashboard/converter", icon: Search },
  { name: "Prescription Scanner", href: "/dashboard/scanner", icon: FileScan },
  { name: "Doctor Consultation", href: "/dashboard/consult", icon: Stethoscope },
  { name: "Phyto Database", href: "/dashboard/database", icon: Leaf },
  { name: "AI Assistant", href: "/dashboard/assistant", icon: MessageSquareHeart },
  { name: "Disease Recommender", href: "/dashboard/disease-recommender", icon: Activity },
  { name: "Interaction Checker", href: "/dashboard/interaction-checker", icon: ShieldCheck },
  { name: "Medicine Comparison", href: "/dashboard/comparison", icon: Scale },
  { name: "Saved Prescriptions", href: "/dashboard/saved-prescriptions", icon: Archive },
  { name: "Siddha Specialist", href: "/dashboard/specialist", icon: Stethoscope },
  { name: "Research Insights", href: "/dashboard/research", icon: Microscope },
];

const mobileQuickTabs = [
  { name: "Home", href: "/dashboard", icon: LayoutDashboard },
  { name: "Convert", href: "/dashboard/converter", icon: Search },
  { name: "Scan", href: "/dashboard/scanner", icon: FileScan },
  { name: "Herbs", href: "/dashboard/database", icon: Leaf },
  { name: "Profile", href: "/dashboard/profile", icon: User },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [avatarInitial, setAvatarInitial] = useState("U");

  useEffect(() => {
    const syncSession = async () => {
      try {
        const session = localStorage.getItem("siddha_user_session");
        const profile = localStorage.getItem("siddha_profile");
        if (session) {
          const parsed = JSON.parse(session);
          if (parsed.username) {
            setAvatarInitial(parsed.username[0].toUpperCase());
            return;
          }
        } else if (profile) {
          const parsed = JSON.parse(profile);
          if (parsed.username) {
            setAvatarInitial(parsed.username[0].toUpperCase());
            return;
          }
        }
        const supabase = getSupabaseClient();
        if (supabase) {
          const { data } = await supabase.auth.getUser();
          if (data.user) {
            const uname =
              (data.user.user_metadata?.username as string) ||
              data.user.email?.split("@")[0] ||
              "User";
            setAvatarInitial(uname[0].toUpperCase());
            localStorage.setItem(
              "siddha_user_session",
              JSON.stringify({ id: data.user.id, email: data.user.email, username: uname, provider: "supabase" })
            );
          }
        }
      } catch {
        // Ignore storage parse error
      }
    };
    const timer = setTimeout(() => {
      void syncSession();
    }, 0);
    return () => clearTimeout(timer);
  }, [pathname]);

  const handleLogout = async () => {
    await signOutUser();
    router.push("/");
  };

  const normalizedPath = pathname.endsWith("/") && pathname.length > 1 ? pathname.slice(0, -1) : pathname;
  const activePageTitle =
    navigation.find((n) => n.href === normalizedPath)?.name || "Dashboard";

  return (
    <div className="min-h-screen bg-sage-50 flex flex-col lg:flex-row overflow-x-hidden">
      {/* Desktop Sidebar Navigation */}
      <aside className="hidden lg:flex w-72 bg-white/85 backdrop-blur-xl border-r border-sage-200 flex-col shadow-[10px_0_40px_-15px_rgba(45,67,45,0.05)] z-20 shrink-0 h-screen sticky top-0">
        <div className="h-20 flex items-center px-6 border-b border-sage-100 flex-shrink-0">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-mint-100 rounded-xl flex items-center justify-center border border-mint-200">
              <Leaf className="w-6 h-6 text-mint-600" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-sage-900 leading-tight">Siddha Botanical</span>
              <span className="text-xs font-semibold text-mint-600 tracking-wider">INTELLIGENCE</span>
            </div>
          </Link>
        </div>

        <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-4 py-5 flex flex-col gap-1">
          <div className="px-4 mb-2 text-xs font-bold tracking-widest text-sage-400 uppercase">Menu</div>
          {navigation.map((item) => {
            const isActive = normalizedPath === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all font-medium text-sm ${
                  isActive
                    ? "bg-mint-600 text-white shadow-md shadow-mint-500/20"
                    : "text-sage-600 hover:bg-mint-50 hover:text-mint-700"
                }`}
              >
                <item.icon className={`w-4 h-4 shrink-0 ${isActive ? "text-mint-100" : "text-sage-400"}`} />
                <span className="truncate">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-sage-100 flex-shrink-0">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sage-500 hover:bg-red-50 hover:text-red-600 transition-colors font-medium"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Slide-Over Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col shadow-2xl z-10">
            <div className="h-16 flex items-center justify-between px-5 border-b border-sage-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 bg-mint-100 rounded-xl flex items-center justify-center border border-mint-200">
                  <Leaf className="w-5 h-5 text-mint-600" />
                </div>
                <span className="font-bold text-sage-900 text-sm">PhytoPharm</span>
              </div>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-xl text-sage-600 hover:bg-sage-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav aria-label="Mobile drawer navigation" className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-1">
              {navigation.map((item) => {
                const isActive = normalizedPath === item.href;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm ${
                      isActive
                        ? "bg-mint-600 text-white shadow-sm"
                        : "text-sage-700 hover:bg-mint-50"
                    }`}
                  >
                    <item.icon className="w-4 h-4 shrink-0" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="p-3 border-t border-sage-100">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-rose-600 hover:bg-rose-50 font-semibold text-sm"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 relative flex flex-col min-h-screen min-w-0">
        {/* Top Header */}
        <header className="h-16 sm:h-20 bg-white/80 backdrop-blur-md border-b border-sage-200/60 flex items-center justify-between px-4 sm:px-8 lg:px-10 sticky top-0 z-30 flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              data-testid="mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2.5 -ml-1 rounded-xl bg-sage-100 text-sage-800 hover:bg-mint-100 transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="text-base sm:text-xl font-bold text-sage-900 truncate">
              {activePageTitle}
            </h2>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/dashboard/profile"
              className="flex items-center gap-2 sm:gap-3 px-2.5 sm:px-4 py-1.5 sm:py-2 bg-white/70 hover:bg-white rounded-2xl border border-sage-200/60 transition-all group shadow-sm"
            >
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-xs font-black text-sage-950 uppercase tracking-tighter">My Account</span>
                <span className="text-[10px] font-bold text-mint-600 uppercase tracking-widest group-hover:text-mint-700 transition-colors">
                  Edit Profile
                </span>
              </div>
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-mint-500 to-emerald-600 border-2 border-white shadow-md flex items-center justify-center text-white font-black text-sm">
                {avatarInitial}
              </div>
            </Link>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 p-4 sm:p-6 lg:p-10 pb-24 lg:pb-10 relative">
          <div
            className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M20 20.5V18H0v-2h20v-2H0v-2h20v-2H0V8h20V6H0V4h20V2H0V0h22v20h2V0h2v20h2V0h2v20h2V0h2v20h2V0h2v20h2v2H20v-1.5zM0 20h2v20H0V20zm4 0h2v20H4V20zm4 0h2v20H8V20zm4 0h2v20h-2V20zm4 0h2v20h-2V20zm4 4h20v2H20v-2zm0 4h20v2H20v-2zm0 4h20v2H20v-2zm0 4h20v2H20v-2z' fill='%232d432d' fill-opacity='1' fill-rule='evenodd'/%3E%3C/svg%3E")`,
            }}
          />
          <div className="relative z-10">{children}</div>
        </div>

        {/* Mobile Bottom Navigation Bar */}
        <nav
          aria-label="Mobile quick navigation"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-lg border-t border-sage-200 px-2 py-1.5 flex justify-around items-center shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
        >
          {mobileQuickTabs.map((tab) => {
            const isActive = normalizedPath === tab.href;
            return (
              <Link
                key={tab.name}
                href={tab.href}
                className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-xl min-w-[56px] min-h-[44px] transition-colors ${
                  isActive ? "text-mint-700 bg-mint-50 font-bold" : "text-sage-500"
                }`}
              >
                <tab.icon className="w-5 h-5 mb-0.5" />
                <span className="text-[10px] leading-tight">{tab.name}</span>
              </Link>
            );
          })}
        </nav>
      </main>
    </div>
  );
}

"use client";

import { Leaf, LayoutDashboard, Search, FileScan, MessageSquareHeart, Stethoscope, LogOut, User, Pill, Activity, ShieldCheck, Microscope, Archive } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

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
    { name: "Saved Prescriptions", href: "/dashboard/saved-prescriptions", icon: Archive },
    { name: "Siddha Specialist", href: "/dashboard/specialist", icon: Stethoscope },
  ];

  return (
    <div className="min-h-screen bg-sage-50 flex overflow-hidden">
      {/* Sidebar Navigation */}
      <aside className="w-72 bg-white/80 backdrop-blur-xl border-r border-sage-200 flex flex-col shadow-[10px_0_40px_-15px_rgba(45,67,45,0.05)] z-20">
        <div className="h-20 flex items-center px-8 border-b border-sage-100 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-mint-100 rounded-xl flex items-center justify-center border border-mint-200">
              <Leaf className="w-6 h-6 text-mint-600" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-sage-900 leading-tight">Siddha Botanical</span>
              <span className="text-xs font-semibold text-mint-600 tracking-wider">INTELLIGENCE</span>
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-6 flex flex-col gap-1">
          <div className="px-4 mb-2 text-xs font-bold tracking-widest text-sage-400 uppercase">Menu</div>
          {navigation.map((item) => {
            const isActive = pathname === item.href;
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
                <item.icon className={`w-4 h-4 ${isActive ? "text-mint-100" : "text-sage-400"}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-sage-100 flex-shrink-0">
          <Link href="/" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sage-500 hover:bg-red-50 hover:text-red-600 transition-colors font-medium">
            <LogOut className="w-5 h-5" />
            Logout
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 relative flex flex-col h-screen overflow-hidden">
        {/* Top Header */}
        <header className="h-20 bg-white/50 backdrop-blur-md border-b border-sage-200/50 flex items-center justify-between px-10 z-10 flex-shrink-0">
          <h2 className="text-xl font-bold text-sage-900">
            {navigation.find(n => n.href === pathname)?.name || "Dashboard"}
          </h2>
          <div className="flex items-center gap-4">
            <Link href="/dashboard/profile" className="flex items-center gap-3 px-4 py-2 bg-white/50 hover:bg-white rounded-2xl border border-sage-200/50 transition-all group shadow-sm">
              <div className="flex flex-col items-end">
                <span className="text-xs font-black text-sage-950 uppercase tracking-tighter">My Account</span>
                <span className="text-[10px] font-bold text-mint-600 uppercase tracking-widest group-hover:text-mint-700 transition-colors">Edit Profile</span>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-mint-500 to-emerald-600 border-2 border-white shadow-md flex items-center justify-center text-white font-black group-hover:scale-105 transition-transform">
                 U
              </div>
            </Link>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-10 relative">
          {/* subtle background pattern inside content area */}
          <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none" 
             style={{
               backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M20 20.5V18H0v-2h20v-2H0v-2h20v-2H0V8h20V6H0V4h20V2H0V0h22v20h2V0h2v20h2V0h2v20h2V0h2v20h2V0h2v20h2v2H20v-1.5zM0 20h2v20H0V20zm4 0h2v20H4V20zm4 0h2v20H8V20zm4 0h2v20h-2V20zm4 0h2v20h-2V20zm4 4h20v2H20v-2zm0 4h20v2H20v-2zm0 4h20v2H20v-2zm0 4h20v2H20v-2z' fill='%232d432d' fill-opacity='1' fill-rule='evenodd'/%3E%3C/svg%3E")`
             }}>
          </div>
          <div className="relative z-10">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}

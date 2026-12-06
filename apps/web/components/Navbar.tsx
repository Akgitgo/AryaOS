"use client";

import React, { useEffect, useState } from "react";
import {
  LayoutDashboard,
  CheckSquare,
  BrainCircuit,
  Bot,
  Activity,
  Cpu,
  GraduationCap,
  Wallet,
  Navigation,
  Zap,
} from "lucide-react";

interface HealthStatus {
  status: string;
  database: { status: string };
  llm: {
    provider: string;
    available: boolean;
    configured_model: string;
    error?: string;
  };
}

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  health: HealthStatus | null;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, health }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const isOllamaAvailable = health?.llm?.available ?? false;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 25);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "tasks", label: "Tasks", icon: CheckSquare },
    { id: "memory", label: "Memory Bank", icon: BrainCircuit },
    { id: "learning", label: "Learning", icon: GraduationCap },
    { id: "expenses", label: "Expenses", icon: Wallet },
    { id: "commute", label: "Commute", icon: Navigation },
    { id: "automations", label: "Automations", icon: Zap },
    { id: "ai", label: "AI Playground", icon: Bot },
  ];

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ease-in-out ${isScrolled ? "pt-3 px-3 sm:px-6" : "pt-0 px-0"}`}>
      <div
        className={`w-full transition-all duration-300 ease-in-out ${
          isScrolled
            ? "max-w-[98%] mx-auto bg-slate-950/85 backdrop-blur-2xl border border-indigo-500/30 shadow-2xl shadow-indigo-950/60 rounded-2xl px-5 py-2.5"
            : "border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-xl px-6 py-3"
        }`}
      >
        <div className="flex items-center justify-between w-full gap-4">
          {/* Logo */}
          <div
            className="flex items-center space-x-2.5 cursor-pointer shrink-0 group"
            onClick={() => setActiveTab("dashboard")}
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-cyan-400 p-[1px] shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-all">
              <div className="w-full h-full bg-slate-950 rounded-[11px] flex items-center justify-center">
                <BrainCircuit className="w-4 h-4 text-indigo-400 group-hover:text-cyan-300 transition-colors" />
              </div>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="font-extrabold text-sm text-white tracking-widest uppercase">
                ARYA <span className="text-indigo-400">OS</span>
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                v1.0
              </span>
            </div>
          </div>

          {/* Navigation Tabs - Utilizes bar space with refined smaller typography */}
          <nav className="flex items-center space-x-1 overflow-x-auto no-scrollbar py-0.5 px-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-[12px] font-semibold tracking-wide transition-all duration-200 whitespace-nowrap ${
                    isActive
                      ? "bg-gradient-to-r from-indigo-600/25 to-cyan-600/20 text-indigo-300 border border-indigo-500/40 shadow-sm shadow-indigo-500/20"
                      : "text-slate-400 hover:text-slate-100 hover:bg-slate-900/70"
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? "text-indigo-400" : "text-slate-400"}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* System Status Indicators */}
          <div className="flex items-center space-x-2.5 shrink-0">
            <div
              className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all ${
                isOllamaAvailable
                  ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                  : "bg-amber-500/10 text-amber-300 border-amber-500/30"
              }`}
            >
              <Cpu className={`w-3 h-3 ${isOllamaAvailable ? "text-emerald-400 animate-pulse" : "text-amber-400"}`} />
              <span className="hidden xl:inline">
                {isOllamaAvailable ? `Ollama (${health?.llm?.configured_model})` : "Ollama Offline"}
              </span>
            </div>

            <div
              className={`w-2 h-2 rounded-full ${
                health?.status === "healthy"
                  ? "bg-emerald-400 shadow-md shadow-emerald-500/50"
                  : "bg-rose-400 shadow-md shadow-rose-500/50"
              }`}
              title={`API Status: ${health?.status || "Connecting..."}`}
            />
          </div>
        </div>
      </div>
    </header>
  );
};

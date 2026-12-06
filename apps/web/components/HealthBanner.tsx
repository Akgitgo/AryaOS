"use client";

import React from "react";
import { Server, Database, Cpu, AlertTriangle, CheckCircle2 } from "lucide-react";

interface HealthStatus {
  status: string;
  version: string;
  environment: string;
  database: { status: string; engine: string };
  llm: {
    provider: string;
    available: boolean;
    configured_model: string;
    available_models?: string[];
    error?: string;
  };
}

interface HealthBannerProps {
  health: HealthStatus | null;
  loading: boolean;
}

export const HealthBanner: React.FC<HealthBannerProps> = ({ health, loading }) => {
  if (loading) {
    return (
      <div className="animate-pulse glass-panel rounded-2xl p-6 mb-8 border border-slate-800">
        <div className="h-6 bg-slate-800 rounded w-1/4 mb-4"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="h-20 bg-slate-800/50 rounded-xl"></div>
          <div className="h-20 bg-slate-800/50 rounded-xl"></div>
          <div className="h-20 bg-slate-800/50 rounded-xl"></div>
        </div>
      </div>
    );
  }

  const isApiHealthy = health?.status === "healthy";
  const isDbHealthy = health?.database?.status === "connected";
  const isLlmAvailable = health?.llm?.available ?? false;

  return (
    <div className="glass-panel rounded-2xl p-6 mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <span>System Health & Status</span>
          <span className="text-xs font-normal text-slate-400 px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800">
            Local Instance
          </span>
        </h2>
        <span className="text-xs text-slate-400">Environment: {health?.environment || "development"}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Backend API Card */}
        <div className={`p-4 rounded-xl border flex items-center justify-between ${
          isApiHealthy ? "bg-emerald-950/20 border-emerald-500/30 text-emerald-300" : "bg-rose-950/20 border-rose-500/30 text-rose-300"
        }`}>
          <div className="flex items-center space-x-3">
            <Server className="w-6 h-6" />
            <div>
              <div className="text-xs text-slate-400">FastAPI Backend</div>
              <div className="font-semibold text-sm">{isApiHealthy ? "Online & Healthy" : "Offline / Degraded"}</div>
            </div>
          </div>
          {isApiHealthy ? <CheckCircle2 className="w-5 h-5 text-emerald-400" /> : <AlertTriangle className="w-5 h-5 text-rose-400" />}
        </div>

        {/* SQLite Database Card */}
        <div className={`p-4 rounded-xl border flex items-center justify-between ${
          isDbHealthy ? "bg-cyan-950/20 border-cyan-500/30 text-cyan-300" : "bg-rose-950/20 border-rose-500/30 text-rose-300"
        }`}>
          <div className="flex items-center space-x-3">
            <Database className="w-6 h-6" />
            <div>
              <div className="text-xs text-slate-400">SQLite Database</div>
              <div className="font-semibold text-sm">{isDbHealthy ? "Connected (arya_os.db)" : "Connection Error"}</div>
            </div>
          </div>
          {isDbHealthy ? <CheckCircle2 className="w-5 h-5 text-cyan-400" /> : <AlertTriangle className="w-5 h-5 text-rose-400" />}
        </div>

        {/* Ollama LLM Runtime Card */}
        <div className={`p-4 rounded-xl border flex items-center justify-between ${
          isLlmAvailable ? "bg-indigo-950/20 border-indigo-500/30 text-indigo-300" : "bg-amber-950/20 border-amber-500/30 text-amber-300"
        }`}>
          <div className="flex items-center space-x-3">
            <Cpu className="w-6 h-6" />
            <div>
              <div className="text-xs text-slate-400">Ollama Runtime</div>
              <div className="font-semibold text-sm truncate max-w-[150px]">
                {isLlmAvailable ? `Model: ${health?.llm?.configured_model}` : "Ollama Unavailable"}
              </div>
            </div>
          </div>
          {isLlmAvailable ? (
            <CheckCircle2 className="w-5 h-5 text-indigo-400" />
          ) : (
            <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-medium">Fallback</span>
          )}
        </div>
      </div>
    </div>
  );
};

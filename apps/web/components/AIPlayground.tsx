"use client";

import React, { useState } from "react";
import { Bot, Send, AlertTriangle, Cpu, Clock, RefreshCw, Zap, Sparkles, CheckCircle2 } from "lucide-react";

interface HealthStatus {
  llm: {
    provider: string;
    available: boolean;
    configured_model: string;
    available_models?: string[];
    error?: string;
  };
}

interface AIPlaygroundProps {
  health: HealthStatus | null;
  onRefreshHealth: () => void;
}

export const AIPlayground: React.FC<AIPlaygroundProps> = ({ health, onRefreshHealth }) => {
  const [prompt, setPrompt] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("You are Arya OS, a helpful, precise personal AI assistant.");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<{
    text: string;
    model: string;
    provider: string;
    available: boolean;
    error?: string;
    latency_ms?: number;
  } | null>(null);

  const isOllamaAvailable = health?.llm?.available ?? false;

  const handleSendPrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || loading) return;

    setLoading(true);
    setResponse(null);

    try {
      const res = await fetch("/api/ai/prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          system_prompt: systemPrompt || undefined,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setResponse(data);
      } else {
        setResponse({
          text: "",
          model: health?.llm?.configured_model || "unknown",
          provider: health?.llm?.provider || "ollama",
          available: false,
          error: `HTTP ${res.status}: Failed to process AI prompt.`,
        });
      }
    } catch (err: any) {
      setResponse({
        text: "",
        model: health?.llm?.configured_model || "unknown",
        provider: health?.llm?.provider || "ollama",
        available: false,
        error: `Network error: ${err.message || "Could not reach Arya OS backend API."}`,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Bot className="w-7 h-7 text-indigo-400" />
            <span>AI Playground</span>
          </h2>
          <p className="text-sm text-slate-400">Direct interactive testing with your local Ollama LLM provider.</p>
        </div>

        <button
          onClick={onRefreshHealth}
          className="bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition-all self-start sm:self-auto"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Check Status</span>
        </button>
      </div>

      {/* Ollama Unavailable Graceful Alert */}
      {!isOllamaAvailable && (
        <div className="p-5 rounded-2xl bg-amber-950/30 border border-amber-500/40 text-amber-200 flex items-start gap-4">
          <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-semibold text-amber-300">Ollama Runtime is Currently Unavailable</h4>
            <p className="text-sm text-amber-200/80">
              Arya OS is running locally in fallback mode. To enable local AI responses:
            </p>
            <ul className="text-xs text-amber-300/80 list-disc list-inside space-y-0.5 pt-1 font-mono">
              <li>Install Ollama from <a href="https://ollama.com" target="_blank" rel="noreferrer" className="underline text-indigo-400">ollama.com</a></li>
              <li>Run <code className="bg-amber-900/50 px-1 py-0.5 rounded">ollama serve</code></li>
              <li>Pull model: <code className="bg-amber-900/50 px-1 py-0.5 rounded">ollama pull {health?.llm?.configured_model || "llama3:latest"}</code></li>
            </ul>
            {health?.llm?.error && (
              <div className="text-xs font-mono text-amber-400/90 pt-1">
                Details: {health.llm.error}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls & Configuration Sidebar */}
        <div className="glass-panel rounded-2xl p-5 border border-slate-800 space-y-4">
          <h3 className="font-semibold text-white text-sm flex items-center gap-2 border-b border-slate-800 pb-3">
            <Cpu className="w-4 h-4 text-indigo-400" />
            <span>LLM Provider Metadata</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <span className="text-slate-500 block">Active Provider</span>
              <span className="font-mono text-indigo-300 font-semibold uppercase">{health?.llm?.provider || "ollama"}</span>
            </div>

            <div>
              <span className="text-slate-500 block">Target Model</span>
              <span className="font-mono text-slate-200">{health?.llm?.configured_model || "llama3:latest"}</span>
            </div>

            <div>
              <span className="text-slate-500 block">Available Local Models</span>
              {health?.llm?.available_models && health.llm.available_models.length > 0 ? (
                <div className="flex flex-wrap gap-1 mt-1">
                  {health.llm.available_models.map((m) => (
                    <span key={m} className="px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800 font-mono">
                      {m}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-slate-500 italic">None detected</span>
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 space-y-2">
            <label className="block text-xs font-semibold text-slate-300">System Prompt</label>
            <textarea
              rows={3}
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Prompt Input & Execution Window */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSendPrompt} className="glass-panel rounded-2xl p-5 border border-slate-800 space-y-4">
            <label className="block text-sm font-semibold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span>Enter Prompt</span>
            </label>

            <textarea
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask Arya OS to summarize your tasks, reason about decisions, or execute queries..."
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />

            <div className="flex justify-between items-center">
              <span className="text-xs text-slate-500">Press submit to process via local API</span>
              <button
                type="submit"
                disabled={loading || !prompt.trim()}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-6 py-2.5 rounded-xl font-medium flex items-center gap-2 transition-all shadow-lg shadow-indigo-600/30"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span>Generate Response</span>
              </button>
            </div>
          </form>

          {/* Response Display Box */}
          {response && (
            <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-4">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <div className="flex items-center space-x-2">
                  <Bot className="w-5 h-5 text-indigo-400" />
                  <span className="font-semibold text-white text-sm">LLM Output</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-900 text-indigo-300 font-mono">
                    {response.model}
                  </span>
                </div>

                {response.latency_ms && (
                  <span className="text-xs text-slate-400 flex items-center gap-1 font-mono">
                    <Clock className="w-3.5 h-3.5 text-indigo-400" /> {response.latency_ms} ms
                  </span>
                )}
              </div>

              {response.error ? (
                <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-500/30 text-rose-300 text-xs font-mono">
                  {response.error}
                </div>
              ) : (
                <div className="text-slate-200 text-sm leading-relaxed whitespace-pre-wrap font-sans">
                  {response.text}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

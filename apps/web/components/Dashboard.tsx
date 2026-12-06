"use client";

import React, { useState } from "react";
import { CheckSquare, BrainCircuit, Bot, ArrowRight, Plus, Sparkles, Send, Loader2 } from "lucide-react";

interface Task {
  id: string;
  title: string;
  priority: string;
  status: string;
  due_date?: string;
  project?: string;
}

interface Memory {
  id: string;
  type: string;
  content: string;
  source: string;
  created_at: string;
}

interface DashboardProps {
  tasks: Task[];
  memories: Memory[];
  onNavigate: (tab: string) => void;
  onQuickPrompt: (prompt: string) => void;
  promptLoading: boolean;
  promptResult: string | null;
}

export const Dashboard: React.FC<DashboardProps> = ({
  tasks,
  memories,
  onNavigate,
  onQuickPrompt,
  promptLoading,
  promptResult
}) => {
  const [quickInput, setQuickInput] = useState("");

  const pendingTasks = tasks.filter(t => t.status !== "completed");
  const completedTasks = tasks.filter(t => t.status === "completed");

  const handlePromptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickInput.trim()) return;
    onQuickPrompt(quickInput);
  };

  return (
    <div className="space-y-8">
      {/* Quick AI Prompt Box */}
      <div className="glass-panel rounded-2xl p-6 relative overflow-hidden border border-indigo-500/20 glow-indigo">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex items-center space-x-2 text-indigo-400 font-semibold mb-2">
          <Sparkles className="w-5 h-5 animate-pulse" />
          <span>Ask Arya OS</span>
        </div>
        <p className="text-sm text-slate-400 mb-4">
          Interact with your local Ollama intelligence model directly.
        </p>

        <form onSubmit={handlePromptSubmit} className="flex gap-3">
          <input
            type="text"
            value={quickInput}
            onChange={(e) => setQuickInput(e.target.value)}
            placeholder="Type a query or prompt for your local AI..."
            className="flex-1 bg-slate-900/80 border border-slate-700/80 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={promptLoading || !quickInput.trim()}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-medium flex items-center gap-2 transition-all shadow-lg shadow-indigo-600/30"
          >
            {promptLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            <span>Ask</span>
          </button>
        </form>

        {promptResult && (
          <div className="mt-4 p-4 rounded-xl bg-slate-900/90 border border-indigo-500/30 text-slate-200 text-sm whitespace-pre-wrap">
            <div className="text-xs font-semibold text-indigo-400 mb-1 flex items-center gap-1">
              <Bot className="w-4 h-4" /> AI Response:
            </div>
            {promptResult}
          </div>
        )}
      </div>

      {/* Quick Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel glass-panel-hover rounded-2xl p-6 cursor-pointer" onClick={() => onNavigate("tasks")}>
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/20 text-indigo-400">
              <CheckSquare className="w-6 h-6" />
            </div>
            <span className="text-xs text-indigo-300 font-medium flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="text-3xl font-bold text-white mb-1">{pendingTasks.length}</div>
          <div className="text-sm text-slate-400">Pending Tasks ({completedTasks.length} completed)</div>
        </div>

        <div className="glass-panel glass-panel-hover rounded-2xl p-6 cursor-pointer" onClick={() => onNavigate("memory")}>
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-cyan-500/10 rounded-xl border border-cyan-500/20 text-cyan-400">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <span className="text-xs text-cyan-300 font-medium flex items-center gap-1">
              Search Memory <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="text-3xl font-bold text-white mb-1">{memories.length}</div>
          <div className="text-sm text-slate-400">Stored Personal Memories</div>
        </div>

        <div className="glass-panel glass-panel-hover rounded-2xl p-6 cursor-pointer" onClick={() => onNavigate("ai")}>
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-emerald-400">
              <Bot className="w-6 h-6" />
            </div>
            <span className="text-xs text-emerald-300 font-medium flex items-center gap-1">
              AI Playground <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="text-3xl font-bold text-white mb-1">Local</div>
          <div className="text-sm text-slate-400">Ollama LLM Orchestration</div>
        </div>
      </div>

      {/* Two-Column Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Tasks */}
        <div className="glass-panel rounded-2xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-indigo-400" />
              <span>Priority Tasks</span>
            </h3>
            <button
              onClick={() => onNavigate("tasks")}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1"
            >
              Manage Tasks <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {pendingTasks.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-sm">
              No pending tasks. Create your first task in the Tasks tab!
            </div>
          ) : (
            <div className="space-y-3">
              {pendingTasks.slice(0, 5).map((task) => (
                <div key={task.id} className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="font-medium text-white text-sm">{task.title}</div>
                    <div className="text-xs text-slate-400 mt-1 flex gap-2">
                      <span>Project: {task.project || "general"}</span>
                      {task.due_date && <span>Due: {task.due_date}</span>}
                    </div>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full uppercase tracking-wider font-semibold ${
                    task.priority === "urgent" ? "bg-rose-500/20 text-rose-300 border border-rose-500/30" :
                    task.priority === "high" ? "bg-amber-500/20 text-amber-300 border border-amber-500/30" :
                    "bg-slate-800 text-slate-300 border border-slate-700"
                  }`}>
                    {task.priority}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Memories */}
        <div className="glass-panel rounded-2xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <BrainCircuit className="w-5 h-5 text-cyan-400" />
              <span>Recent Memories</span>
            </h3>
            <button
              onClick={() => onNavigate("memory")}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1"
            >
              Open Bank <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {memories.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-sm">
              No memories recorded yet. Store facts and goals in the Memory Bank.
            </div>
          ) : (
            <div className="space-y-3">
              {memories.slice(0, 5).map((mem) => (
                <div key={mem.id} className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex items-start justify-between">
                  <div className="pr-4">
                    <div className="text-sm text-slate-200 line-clamp-2">{mem.content}</div>
                    <div className="text-xs text-slate-500 mt-1">Source: {mem.source}</div>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 font-medium capitalize">
                    {mem.type}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

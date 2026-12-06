"use client";

import React, { useState } from "react";
import {
  Zap,
  CheckCircle2,
  XCircle,
  Play,
  ShieldCheck,
  Sparkles,
  Clock,
  RefreshCw,
  Sliders,
  FileCheck,
  AlertOctagon,
  History,
  TrendingUp,
  Layers,
} from "lucide-react";

export interface AutomationProposal {
  id: string;
  title: string;
  description: string;
  pattern_count: number;
  estimated_time_saved_mins_per_week: number;
  trigger_config: string;
  condition_config: string;
  action_config: string;
  verification_config: string;
  status: "proposed" | "approved" | "rejected";
  created_at: string;
  updated_at: string;
}

export interface AuditLog {
  id: string;
  proposal_id: string;
  executed_at: string;
  status: "success" | "failed" | "verification_failed";
  action_summary: string;
  verification_result: string;
  error_message?: string;
}

export interface AutomationSummary {
  total_proposals: number;
  pending_approvals_count: number;
  approved_count: number;
  total_time_saved_mins_per_week: number;
  total_executions: number;
}

interface AutomationControlProps {
  proposals: AutomationProposal[];
  summary: AutomationSummary | null;
  auditLogs: AuditLog[];
  onScanPatterns: () => Promise<void>;
  onApproveProposal: (id: string) => Promise<void>;
  onRejectProposal: (id: string) => Promise<void>;
  onExecuteProposal: (id: string) => Promise<AuditLog | null>;
}

export const AutomationControl: React.FC<AutomationControlProps> = ({
  proposals,
  summary,
  auditLogs,
  onScanPatterns,
  onApproveProposal,
  onRejectProposal,
  onExecuteProposal,
}) => {
  const [scanning, setScanning] = useState(false);
  const [executingId, setExecutingId] = useState<string | null>(null);

  const pendingProposals = proposals.filter((p) => p.status === "proposed");
  const approvedProposals = proposals.filter((p) => p.status === "approved");

  const handleScanClick = async () => {
    setScanning(true);
    try {
      await onScanPatterns();
    } catch (e) {
      console.error("Scan error:", e);
    } finally {
      setScanning(false);
    }
  };

  const handleRunExecution = async (id: string) => {
    setExecutingId(id);
    try {
      await onExecuteProposal(id);
    } catch (e) {
      console.error("Execution error:", e);
    } finally {
      setExecutingId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header & Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Zap className="w-7 h-7 text-amber-400" />
            Proactive Meta-Agent & Safe Automation Control
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Detect repeated user workflows, review AI automation proposals, enforce human approvals, and run safe verified automations.
          </p>
        </div>

        <button
          onClick={handleScanClick}
          disabled={scanning}
          className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-sm font-bold transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${scanning ? "animate-spin" : ""}`} />
          <span>{scanning ? "Scanning Activity..." : "Scan Activity Patterns"}</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Pending Approvals</span>
            <AlertOctagon className="w-5 h-5 text-amber-400" />
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-white">{summary?.pending_approvals_count || 0}</span>
            <span className="text-xs text-amber-400 font-medium">Requires Approval</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Approved Workflows</span>
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-white">{summary?.approved_count || 0}</span>
            <span className="text-xs text-emerald-400 font-medium">Active Safe Engine</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Time Saved</span>
            <TrendingUp className="w-5 h-5 text-cyan-400" />
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-white">{summary?.total_time_saved_mins_per_week || 0} <span className="text-base font-normal text-slate-400">min/wk</span></span>
            <span className="text-xs text-cyan-400 font-medium">Automated Effort</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Executions</span>
            <History className="w-5 h-5 text-indigo-400" />
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-white">{summary?.total_executions || 0}</span>
            <span className="text-xs text-indigo-400 font-medium">Verified Logs</span>
          </div>
        </div>
      </div>

      {/* Pending Approval Section */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-400" />
          Proposals Awaiting Human Approval ({pendingProposals.length})
        </h2>

        {pendingProposals.length === 0 ? (
          <div className="text-center py-8 bg-slate-900/40 border border-slate-800 rounded-2xl text-slate-500 text-sm">
            No pending proposals. Click <strong>Scan Activity Patterns</strong> to analyze logged actions!
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {pendingProposals.map((prop) => (
              <div
                key={prop.id}
                className="bg-slate-900/70 border border-amber-500/30 rounded-2xl p-6 transition-all space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/20">
                      {prop.pattern_count} Pattern Repetitions Detected
                    </span>
                    <span className="text-xs text-emerald-400 font-bold">
                      ~{prop.estimated_time_saved_mins_per_week} mins/wk saved
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-white">{prop.title}</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{prop.description}</p>

                  <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 text-xs text-slate-400 space-y-1">
                    <div>Trigger: <code className="text-amber-300 font-mono">{prop.trigger_config}</code></div>
                    <div>Verification: <code className="text-cyan-300 font-mono">{prop.verification_config}</code></div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800 flex items-center justify-end space-x-3">
                  <button
                    onClick={() => onRejectProposal(prop.id)}
                    className="flex items-center space-x-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition-all"
                  >
                    <XCircle className="w-4 h-4 text-rose-400" />
                    <span>Reject</span>
                  </button>
                  <button
                    onClick={() => onApproveProposal(prop.id)}
                    className="flex items-center space-x-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-md transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Approve Automation</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Approved Automations Section */}
      <div className="space-y-4 pt-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          Active & Approved Automations ({approvedProposals.length})
        </h2>

        {approvedProposals.length === 0 ? (
          <div className="text-center py-8 bg-slate-900/40 border border-slate-800 rounded-2xl text-slate-500 text-sm">
            No approved automations currently active. Approve a proposal above to enable execution.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {approvedProposals.map((prop) => (
              <div
                key={prop.id}
                className="bg-slate-900/70 border border-emerald-500/30 rounded-2xl p-6 transition-all space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" /> Human Approved
                    </span>
                    <span className="text-xs text-cyan-400 font-medium">
                      Est: {prop.estimated_time_saved_mins_per_week} min/wk
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white">{prop.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{prop.description}</p>
                </div>

                <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-xs text-slate-500">Status: Active & Guarded</span>
                  <button
                    onClick={() => handleRunExecution(prop.id)}
                    disabled={executingId === prop.id}
                    className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md transition-all disabled:opacity-50"
                  >
                    {executingId === prop.id ? <Clock className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                    <span>Run Automation Now</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Execution Audit Trail Table */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-4 backdrop-blur-xl">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <FileCheck className="w-4 h-4 text-indigo-400" /> Execution Audit Trail ({auditLogs.length})
        </h2>

        {auditLogs.length === 0 ? (
          <div className="text-center py-8 text-slate-500 text-sm">
            No execution audit logs recorded yet. Run an approved automation above!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/60 text-slate-400 font-semibold border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Executed At</th>
                  <th className="py-3 px-4">Action Summary</th>
                  <th className="py-3 px-4">Verification Check</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/40 transition-all">
                    <td className="py-3 px-4 font-medium text-slate-400">
                      {new Date(log.executed_at).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-semibold text-white">{log.action_summary}</td>
                    <td className="py-3 px-4 font-mono text-cyan-300">{log.verification_result}</td>
                    <td className="py-3 px-4 text-right">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        log.status === "success"
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                          : "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                      }`}>
                        {log.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

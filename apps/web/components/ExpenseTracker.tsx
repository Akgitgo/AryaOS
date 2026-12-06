"use client";

import React, { useState } from "react";
import {
  Wallet,
  TrendingUp,
  AlertTriangle,
  Plus,
  Trash2,
  PieChart,
  Filter,
  IndianRupee,
  Calendar,
  Tag,
  Store,
  FileText,
  X,
  Sparkles,
  ShieldAlert,
} from "lucide-react";

export interface Expense {
  id: string;
  amount: number;
  category: string;
  merchant?: string;
  expense_date: string;
  notes?: string;
  is_anomaly: boolean;
  anomaly_score: number;
  created_at: string;
}

export interface ExpenseSummary {
  total_spent: number;
  daily_average: number;
  total_transactions: number;
  anomalies_count: number;
  category_totals: Record<string, number>;
  top_category?: string;
}

export interface AnomalyDiagnostic {
  expense_id: string;
  amount: number;
  category: string;
  merchant?: string;
  expense_date: string;
  is_anomaly: boolean;
  anomaly_score: number;
  detection_method: string;
  baseline_mean: number;
  baseline_std: number;
  training_sample_size: number;
  explanation: string;
}

interface ExpenseTrackerProps {
  expenses: Expense[];
  summary: ExpenseSummary | null;
  anomalies: AnomalyDiagnostic[];
  onCreateExpense: (expense: Partial<Expense>) => Promise<void>;
  onDeleteExpense: (id: string) => Promise<void>;
}

const CATEGORIES = [
  "Food",
  "Transport",
  "Utilities",
  "Shopping",
  "Entertainment",
  "Health",
  "Subscriptions",
  "Other",
];

export const ExpenseTracker: React.FC<ExpenseTrackerProps> = ({
  expenses,
  summary,
  anomalies,
  onCreateExpense,
  onDeleteExpense,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("all");
  const [showAnomaliesOnly, setShowAnomaliesOnly] = useState(false);

  // Form State
  const [amount, setAmount] = useState<string>("");
  const [category, setCategory] = useState<string>("Food");
  const [merchant, setMerchant] = useState<string>("");
  const [expenseDate, setExpenseDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState<string>("");

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) return;

    await onCreateExpense({
      amount: numAmount,
      category,
      merchant: merchant || undefined,
      expense_date: expenseDate,
      notes: notes || undefined,
    });

    setAmount("");
    setMerchant("");
    setNotes("");
    setIsModalOpen(false);
  };

  const filteredExpenses = expenses.filter((e) => {
    if (selectedCategoryFilter !== "all" && e.category !== selectedCategoryFilter) return false;
    if (showAnomaliesOnly && !e.is_anomaly) return false;
    return true;
  });

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Wallet className="w-7 h-7 text-emerald-400" />
            Expense Agent & Local ML Anomaly Detector
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Track expenses in Rupees (₹), view daily averages & category trends, and detect unusual transactions with local ML.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-medium transition-all shadow-lg shadow-emerald-600/25"
        >
          <Plus className="w-4 h-4" />
          <span>Log Expense</span>
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Spent</span>
            <IndianRupee className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-white">₹{summary?.total_spent.toFixed(2) || "0.00"}</span>
            <span className="text-xs text-slate-500">{summary?.total_transactions || 0} items</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Daily Average</span>
            <TrendingUp className="w-5 h-5 text-cyan-400" />
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-white">₹{summary?.daily_average.toFixed(2) || "0.00"}</span>
            <span className="text-xs text-cyan-400 font-medium">Per Active Day</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Flagged Anomalies</span>
            <AlertTriangle className="w-5 h-5 text-rose-400" />
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-white">{summary?.anomalies_count || 0}</span>
            <span className="text-xs text-rose-400 font-medium">Unusual Purchases</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Top Category</span>
            <PieChart className="w-5 h-5 text-amber-400" />
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-xl font-bold text-white truncate max-w-[140px]">{summary?.top_category || "N/A"}</span>
            <span className="text-xs text-amber-400 font-medium">
              ₹{summary?.top_category ? (summary.category_totals[summary.top_category] || 0).toFixed(0) : "0"}
            </span>
          </div>
        </div>
      </div>

      {/* ML Anomaly Alert Banner */}
      {anomalies.length > 0 && (
        <div className="bg-gradient-to-r from-rose-950/60 via-slate-900/90 to-amber-950/40 border border-rose-500/40 rounded-2xl p-5 space-y-4 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-rose-400 font-bold text-base">
              <ShieldAlert className="w-5 h-5 animate-pulse" />
              <span>Unusual Spending Anomalies Detected ({anomalies.length})</span>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-300 border border-rose-500/30 font-semibold">
              Local ML Diagnostics
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {anomalies.map((diag) => (
              <div key={diag.expense_id} className="p-4 rounded-xl bg-slate-950/70 border border-rose-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-white">₹{diag.amount.toFixed(2)}</span>
                  <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30 capitalize">
                    {diag.category}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{diag.explanation}</p>
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800">
                  <span>Method: <strong className="text-indigo-300">{diag.detection_method}</strong></span>
                  <span>Mean: ₹{diag.baseline_mean.toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Category Breakdown & Transaction History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Category Breakdown Progress Bars */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-4 backdrop-blur-xl">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <PieChart className="w-4 h-4 text-emerald-400" /> Category Breakdown
          </h2>

          <div className="space-y-3 pt-2">
            {CATEGORIES.map((cat) => {
              const catSpent = summary?.category_totals[cat] || 0;
              const totalSpent = summary?.total_spent || 1;
              const pct = Math.min(100, Math.round((catSpent / totalSpent) * 100));

              return (
                <div key={cat} className="space-y-1">
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span className="font-medium">{cat}</span>
                    <span className="text-slate-400">₹{catSpent.toFixed(2)} ({pct}%)</span>
                  </div>
                  <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Transaction History Table */}
        <div className="lg:col-span-2 bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-4 backdrop-blur-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Wallet className="w-4 h-4 text-emerald-400" /> Transaction History
            </h2>

            {/* Controls */}
            <div className="flex items-center space-x-3">
              <select
                value={selectedCategoryFilter}
                onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
              >
                <option value="all">All Categories</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>

              <button
                onClick={() => setShowAnomaliesOnly(!showAnomaliesOnly)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                  showAnomaliesOnly
                    ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                    : "bg-slate-950 text-slate-400 border-slate-800 hover:text-white"
                }`}
              >
                Anomalies Only
              </button>
            </div>
          </div>

          {filteredExpenses.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-sm">
              No transactions found. Log your first expense above!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950/60 text-slate-400 font-semibold border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Merchant</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredExpenses.map((exp) => (
                    <tr key={exp.id} className="hover:bg-slate-800/40 transition-all">
                      <td className="py-3 px-4 font-medium text-slate-400">{exp.expense_date}</td>
                      <td className="py-3 px-4">
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 font-medium">
                          {exp.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-white">{exp.merchant || "—"}</td>
                      <td className="py-3 px-4 font-bold text-emerald-400">₹{exp.amount.toFixed(2)}</td>
                      <td className="py-3 px-4">
                        {exp.is_anomaly ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 font-semibold text-[10px]">
                            Anomalous
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-semibold text-[10px]">
                            Normal
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => onDeleteExpense(exp.id)}
                          className="text-slate-500 hover:text-rose-400 p-1 rounded hover:bg-rose-500/10 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* --- MODAL: LOG EXPENSE --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Wallet className="w-5 h-5 text-emerald-400" /> Log New Expense
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Amount (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Merchant / Store</label>
                <input
                  type="text"
                  placeholder="e.g. Swiggy, Uber, Reliance Fresh"
                  value={merchant}
                  onChange={(e) => setMerchant(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Expense Date</label>
                <input
                  type="date"
                  value={expenseDate}
                  onChange={(e) => setExpenseDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Notes</label>
                <textarea
                  rows={2}
                  placeholder="Optional description..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-medium shadow-md shadow-emerald-600/30"
                >
                  Save Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

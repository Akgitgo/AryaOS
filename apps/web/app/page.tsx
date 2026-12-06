"use client";

import React, { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { HealthBanner } from "@/components/HealthBanner";
import { Dashboard } from "@/components/Dashboard";
import { TaskBoard, Task } from "@/components/TaskBoard";
import { MemoryBank, Memory } from "@/components/MemoryBank";
import { LearningTracker, LearningGoal, LearningResource, LearningSession, Recommendation } from "@/components/LearningTracker";
import { ExpenseTracker, Expense, ExpenseSummary, AnomalyDiagnostic } from "@/components/ExpenseTracker";
import { CommuteTracker, CommuteLog, CommuteSummary, CommutePrediction } from "@/components/CommuteTracker";
import { AutomationControl, AutomationProposal, AuditLog, AutomationSummary } from "@/components/AutomationControl";
import { AIPlayground } from "@/components/AIPlayground";

const API_BASE = "";

export default function Home() {
  const [activeTab, setActiveTab] = useState("dashboard");

  // Health State
  const [health, setHealth] = useState<any>(null);
  const [healthLoading, setHealthLoading] = useState(true);

  // Data States
  const [tasks, setTasks] = useState<Task[]>([]);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [goals, setGoals] = useState<LearningGoal[]>([]);

  // Expense States
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [expenseSummary, setExpenseSummary] = useState<ExpenseSummary | null>(null);
  const [expenseAnomalies, setExpenseAnomalies] = useState<AnomalyDiagnostic[]>([]);

  // Commute States
  const [commuteLogs, setCommuteLogs] = useState<CommuteLog[]>([]);
  const [commuteSummary, setCommuteSummary] = useState<CommuteSummary | null>(null);

  // Automation States
  const [proposals, setProposals] = useState<AutomationProposal[]>([]);
  const [automationSummary, setAutomationSummary] = useState<AutomationSummary | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // Memory Search Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("all");

  // AI Prompt State
  const [promptLoading, setPromptLoading] = useState(false);
  const [promptResult, setPromptResult] = useState<string | null>(null);

  // Fetch Health
  const fetchHealth = async () => {
    setHealthLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/health`);
      if (res.ok) {
        const data = await res.json();
        setHealth(data);
      }
    } catch (e) {
      console.error("Failed to fetch system health:", e);
    } finally {
      setHealthLoading(false);
    }
  };

  // Fetch Tasks
  const fetchTasks = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/tasks`);
      if (res.ok) {
        const data = await res.json();
        setTasks(data);
      }
    } catch (e) {
      console.error("Failed to fetch tasks:", e);
    }
  };

  // Fetch Memories
  const fetchMemories = async () => {
    try {
      let url = `${API_BASE}/api/memory?`;
      if (searchQuery) url += `q=${encodeURIComponent(searchQuery)}&`;
      if (selectedType !== "all") url += `type_filter=${encodeURIComponent(selectedType)}`;

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setMemories(data);
      }
    } catch (e) {
      console.error("Failed to fetch memories:", e);
    }
  };

  // Fetch Learning Goals
  const fetchGoals = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/learning/goals`);
      if (res.ok) {
        const data = await res.json();
        setGoals(data);
      }
    } catch (e) {
      console.error("Failed to fetch learning goals:", e);
    }
  };

  // Fetch Expenses & Summaries
  const fetchExpenses = async () => {
    try {
      const [resList, resSum, resDiag] = await Promise.all([
        fetch(`${API_BASE}/api/expenses`),
        fetch(`${API_BASE}/api/expenses/summary`),
        fetch(`${API_BASE}/api/expenses/anomalies`),
      ]);

      if (resList.ok) setExpenses(await resList.json());
      if (resSum.ok) setExpenseSummary(await resSum.json());
      if (resDiag.ok) setExpenseAnomalies(await resDiag.json());
    } catch (e) {
      console.error("Failed to fetch expenses:", e);
    }
  };

  // Fetch Commute Data
  const fetchCommute = async () => {
    try {
      const [resLogs, resSum] = await Promise.all([
        fetch(`${API_BASE}/api/commute/logs`),
        fetch(`${API_BASE}/api/commute/summary`),
      ]);

      if (resLogs.ok) setCommuteLogs(await resLogs.json());
      if (resSum.ok) setCommuteSummary(await resSum.json());
    } catch (e) {
      console.error("Failed to fetch commute data:", e);
    }
  };

  // Fetch Automations Data
  const fetchAutomations = async () => {
    try {
      const [resProps, resSum, resAudit] = await Promise.all([
        fetch(`${API_BASE}/api/automations/proposals`),
        fetch(`${API_BASE}/api/automations/summary`),
        fetch(`${API_BASE}/api/automations/audit-logs`),
      ]);

      if (resProps.ok) setProposals(await resProps.json());
      if (resSum.ok) setAutomationSummary(await resSum.json());
      if (resAudit.ok) setAuditLogs(await resAudit.json());
    } catch (e) {
      console.error("Failed to fetch automations data:", e);
    }
  };

  useEffect(() => {
    fetchHealth();
    fetchTasks();
    fetchMemories();
    fetchGoals();
    fetchExpenses();
    fetchCommute();
    fetchAutomations();
  }, []);

  useEffect(() => {
    fetchMemories();
  }, [searchQuery, selectedType]);

  // Task Handlers
  const handleCreateTask = async (taskData: Partial<Task>) => {
    try {
      const res = await fetch(`${API_BASE}/api/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(taskData),
      });
      if (res.ok) fetchTasks();
    } catch (e) {
      console.error("Error creating task:", e);
    }
  };

  const handleUpdateTask = async (id: string, updates: Partial<Task>) => {
    try {
      const res = await fetch(`${API_BASE}/api/tasks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (res.ok) fetchTasks();
    } catch (e) {
      console.error("Error updating task:", e);
    }
  };

  const handleCompleteTask = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/tasks/${id}/complete`, {
        method: "PATCH",
      });
      if (res.ok) fetchTasks();
    } catch (e) {
      console.error("Error completing task:", e);
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/tasks/${id}`, {
        method: "DELETE",
      });
      if (res.ok) fetchTasks();
    } catch (e) {
      console.error("Error deleting task:", e);
    }
  };

  // Memory Handlers
  const handleCreateMemory = async (memoryData: Partial<Memory>) => {
    try {
      const res = await fetch(`${API_BASE}/api/memory`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(memoryData),
      });
      if (res.ok) fetchMemories();
    } catch (e) {
      console.error("Error creating memory:", e);
    }
  };

  const handleDeleteMemory = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/memory/${id}`, {
        method: "DELETE",
      });
      if (res.ok) fetchMemories();
    } catch (e) {
      console.error("Error deleting memory:", e);
    }
  };

  // Learning Agent Handlers
  const handleCreateGoal = async (goalData: Partial<LearningGoal>) => {
    try {
      const res = await fetch(`${API_BASE}/api/learning/goals`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(goalData),
      });
      if (res.ok) fetchGoals();
    } catch (e) {
      console.error("Error creating goal:", e);
    }
  };

  const handleUpdateGoal = async (id: string, updates: Partial<LearningGoal>) => {
    try {
      const res = await fetch(`${API_BASE}/api/learning/goals/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (res.ok) fetchGoals();
    } catch (e) {
      console.error("Error updating goal:", e);
    }
  };

  const handleDeleteGoal = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/learning/goals/${id}`, {
        method: "DELETE",
      });
      if (res.ok) fetchGoals();
    } catch (e) {
      console.error("Error deleting goal:", e);
    }
  };

  const handleCreateResource = async (resourceData: Partial<LearningResource>) => {
    try {
      const res = await fetch(`${API_BASE}/api/learning/resources`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(resourceData),
      });
      if (res.ok) fetchGoals();
    } catch (e) {
      console.error("Error creating resource:", e);
    }
  };

  const handleUpdateResourceStatus = async (resourceId: string, status: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/learning/resources/${resourceId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) fetchGoals();
    } catch (e) {
      console.error("Error updating resource status:", e);
    }
  };

  const handleDeleteResource = async (resourceId: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/learning/resources/${resourceId}`, {
        method: "DELETE",
      });
      if (res.ok) fetchGoals();
    } catch (e) {
      console.error("Error deleting resource:", e);
    }
  };

  const handleLogSession = async (sessionData: Partial<LearningSession>) => {
    try {
      const res = await fetch(`${API_BASE}/api/learning/sessions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sessionData),
      });
      if (res.ok) fetchGoals();
    } catch (e) {
      console.error("Error logging session:", e);
    }
  };

  const handleGetRecommendation = async (availableMinutes: number): Promise<Recommendation | null> => {
    try {
      const res = await fetch(`${API_BASE}/api/learning/recommendation`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ available_minutes: availableMinutes }),
      });
      if (res.ok) return await res.json();
    } catch (e) {
      console.error("Error getting recommendation:", e);
    }
    return null;
  };

  // Expense Handlers
  const handleCreateExpense = async (expenseData: Partial<Expense>) => {
    try {
      const res = await fetch(`${API_BASE}/api/expenses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(expenseData),
      });
      if (res.ok) fetchExpenses();
    } catch (e) {
      console.error("Error logging expense:", e);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/expenses/${id}`, {
        method: "DELETE",
      });
      if (res.ok) fetchExpenses();
    } catch (e) {
      console.error("Error deleting expense:", e);
    }
  };

  // Commute Handlers
  const handleLogCommute = async (logData: Partial<CommuteLog>) => {
    try {
      const res = await fetch(`${API_BASE}/api/commute/logs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(logData),
      });
      if (res.ok) fetchCommute();
    } catch (e) {
      console.error("Error logging commute:", e);
    }
  };

  const handleDeleteCommuteLog = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/commute/logs/${id}`, {
        method: "DELETE",
      });
      if (res.ok) fetchCommute();
    } catch (e) {
      console.error("Error deleting commute log:", e);
    }
  };

  const handlePredictTravelTime = async (req: {
    route_name: string;
    departure_time: string;
    day_of_week: string;
    weather_condition: string;
  }): Promise<CommutePrediction | null> => {
    try {
      const res = await fetch(`${API_BASE}/api/commute/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(req),
      });
      if (res.ok) return await res.json();
    } catch (e) {
      console.error("Error predicting travel time:", e);
    }
    return null;
  };

  // Automation Handlers
  const handleScanPatterns = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/automations/scan-patterns`, {
        method: "POST",
      });
      if (res.ok) fetchAutomations();
    } catch (e) {
      console.error("Error scanning patterns:", e);
    }
  };

  const handleApproveProposal = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/automations/proposals/${id}/approve`, {
        method: "POST",
      });
      if (res.ok) fetchAutomations();
    } catch (e) {
      console.error("Error approving proposal:", e);
    }
  };

  const handleRejectProposal = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/automations/proposals/${id}/reject`, {
        method: "POST",
      });
      if (res.ok) fetchAutomations();
    } catch (e) {
      console.error("Error rejecting proposal:", e);
    }
  };

  const handleExecuteProposal = async (id: string): Promise<AuditLog | null> => {
    try {
      const res = await fetch(`${API_BASE}/api/automations/proposals/${id}/execute`, {
        method: "POST",
      });
      if (res.ok) {
        const data = await res.json();
        fetchAutomations();
        return data;
      }
    } catch (e) {
      console.error("Error executing proposal:", e);
    }
    return null;
  };

  // Quick Prompt Handler
  const handleQuickPrompt = async (promptText: string) => {
    setPromptLoading(true);
    setPromptResult(null);
    try {
      const res = await fetch(`${API_BASE}/api/ai/prompt`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: promptText }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.available) {
          setPromptResult(data.text);
        } else {
          setPromptResult(`[Ollama Unavailable] ${data.error || "Ollama is not reachable locally."}`);
        }
      }
    } catch (e: any) {
      setPromptResult(`[Error] ${e.message || "Failed to reach API backend."}`);
    } finally {
      setPromptLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} health={health} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <HealthBanner health={health} loading={healthLoading} />

        {activeTab === "dashboard" && (
          <Dashboard
            tasks={tasks}
            memories={memories}
            onNavigate={setActiveTab}
            onQuickPrompt={handleQuickPrompt}
            promptLoading={promptLoading}
            promptResult={promptResult}
          />
        )}

        {activeTab === "tasks" && (
          <TaskBoard
            tasks={tasks}
            onCreateTask={handleCreateTask}
            onUpdateTask={handleUpdateTask}
            onCompleteTask={handleCompleteTask}
            onDeleteTask={handleDeleteTask}
          />
        )}

        {activeTab === "memory" && (
          <MemoryBank
            memories={memories}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedType={selectedType}
            setSelectedType={setSelectedType}
            onCreateMemory={handleCreateMemory}
            onDeleteMemory={handleDeleteMemory}
          />
        )}

        {activeTab === "learning" && (
          <LearningTracker
            goals={goals}
            onCreateGoal={handleCreateGoal}
            onUpdateGoal={handleUpdateGoal}
            onDeleteGoal={handleDeleteGoal}
            onCreateResource={handleCreateResource}
            onUpdateResourceStatus={handleUpdateResourceStatus}
            onDeleteResource={handleDeleteResource}
            onLogSession={handleLogSession}
            onGetRecommendation={handleGetRecommendation}
          />
        )}

        {activeTab === "expenses" && (
          <ExpenseTracker
            expenses={expenses}
            summary={expenseSummary}
            anomalies={expenseAnomalies}
            onCreateExpense={handleCreateExpense}
            onDeleteExpense={handleDeleteExpense}
          />
        )}

        {activeTab === "commute" && (
          <CommuteTracker
            logs={commuteLogs}
            summary={commuteSummary}
            onLogCommute={handleLogCommute}
            onDeleteLog={handleDeleteCommuteLog}
            onPredictTravelTime={handlePredictTravelTime}
          />
        )}

        {activeTab === "automations" && (
          <AutomationControl
            proposals={proposals}
            summary={automationSummary}
            auditLogs={auditLogs}
            onScanPatterns={handleScanPatterns}
            onApproveProposal={handleApproveProposal}
            onRejectProposal={handleRejectProposal}
            onExecuteProposal={handleExecuteProposal}
          />
        )}

        {activeTab === "ai" && (
          <AIPlayground health={health} onRefreshHealth={fetchHealth} />
        )}
      </main>

      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-500">
        Arya OS &copy; {new Date().getFullYear()} — Free-First Personal AI Operating System
      </footer>
    </div>
  );
}

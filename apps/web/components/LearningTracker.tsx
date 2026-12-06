"use client";

import React, { useState } from "react";
import {
  GraduationCap,
  BookOpen,
  Clock,
  Plus,
  Sparkles,
  Trash2,
  CheckCircle2,
  PlayCircle,
  Layers,
  X,
  ExternalLink,
  Target,
  Award,
  ChevronRight,
} from "lucide-react";

export interface LearningResource {
  id: string;
  goal_id: string;
  title: string;
  url?: string;
  resource_type: "book" | "course" | "article" | "video" | "doc" | "other";
  status: "pending" | "in_progress" | "completed";
  created_at: string;
}

export interface LearningSession {
  id: string;
  goal_id: string;
  resource_id?: string;
  duration_minutes: int;
  notes?: string;
  session_date: string;
  created_at: string;
}

export interface LearningGoal {
  id: string;
  title: string;
  description?: string;
  category: string;
  target_hours: number;
  status: "active" | "completed" | "paused";
  created_at: string;
  updated_at: string;
  logged_hours: number;
  resources: LearningResource[];
  sessions: LearningSession[];
}

export interface Recommendation {
  goal_id?: string;
  goal_title: string;
  recommended_action: str;
  reasoning: string;
  resource_title?: string;
  suggested_duration_minutes: number;
}

interface LearningTrackerProps {
  goals: LearningGoal[];
  onCreateGoal: (goal: Partial<LearningGoal>) => Promise<void>;
  onUpdateGoal: (id: string, updates: Partial<LearningGoal>) => Promise<void>;
  onDeleteGoal: (id: string) => Promise<void>;
  onCreateResource: (resource: Partial<LearningResource>) => Promise<void>;
  onUpdateResourceStatus: (resourceId: string, status: string) => Promise<void>;
  onDeleteResource: (resourceId: string) => Promise<void>;
  onLogSession: (session: Partial<LearningSession>) => Promise<void>;
  onGetRecommendation: (availableMinutes: number) => Promise<Recommendation | null>;
}

export const LearningTracker: React.FC<LearningTrackerProps> = ({
  goals,
  onCreateGoal,
  onUpdateGoal,
  onDeleteGoal,
  onCreateResource,
  onUpdateResourceStatus,
  onDeleteResource,
  onLogSession,
  onGetRecommendation,
}) => {
  // Modal states
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [isResourceModalOpen, setIsResourceModalOpen] = useState(false);
  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);

  // AI Recommendation State
  const [availableMinutes, setAvailableMinutes] = useState<number>(30);
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [recLoading, setRecLoading] = useState(false);

  // New Goal Form
  const [goalTitle, setGoalTitle] = useState("");
  const [goalDesc, setGoalDesc] = useState("");
  const [goalCategory, setGoalCategory] = useState("Engineering");
  const [goalTargetHours, setGoalTargetHours] = useState(10);

  // New Resource Form
  const [resTitle, setResTitle] = useState("");
  const [resUrl, setResUrl] = useState("");
  const [resType, setResType] = useState<"book" | "course" | "article" | "video" | "doc" | "other">("course");

  // New Session Form
  const [sessionDuration, setSessionDuration] = useState(45);
  const [sessionNotes, setSessionNotes] = useState("");
  const [sessionResourceId, setSessionResourceId] = useState("");

  // Stats Calculations
  const totalLoggedHours = goals.reduce((acc, g) => acc + (g.logged_hours || 0), 0);
  const activeGoalsCount = goals.filter((g) => g.status === "active").length;
  const completedGoalsCount = goals.filter((g) => g.status === "completed").length;
  const totalResources = goals.reduce((acc, g) => acc + (g.resources?.length || 0), 0);

  const handleCreateGoalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;

    await onCreateGoal({
      title: goalTitle,
      description: goalDesc,
      category: goalCategory,
      target_hours: goalTargetHours,
      status: "active",
    });

    setGoalTitle("");
    setGoalDesc("");
    setGoalCategory("Engineering");
    setGoalTargetHours(10);
    setIsGoalModalOpen(false);
  };

  const handleCreateResourceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGoalId || !resTitle.trim()) return;

    await onCreateResource({
      goal_id: selectedGoalId,
      title: resTitle,
      url: resUrl || undefined,
      resource_type: resType,
      status: "pending",
    });

    setResTitle("");
    setResUrl("");
    setResType("course");
    setIsResourceModalOpen(false);
  };

  const handleLogSessionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGoalId || sessionDuration <= 0) return;

    await onLogSession({
      goal_id: selectedGoalId,
      resource_id: sessionResourceId || undefined,
      duration_minutes: sessionDuration,
      notes: sessionNotes,
    });

    setSessionDuration(45);
    setSessionNotes("");
    setSessionResourceId("");
    setIsSessionModalOpen(false);
  };

  const handleFetchRecommendation = async () => {
    setRecLoading(true);
    try {
      const rec = await onGetRecommendation(availableMinutes);
      setRecommendation(rec);
    } catch (e) {
      console.error("Failed to fetch recommendation", e);
    } finally {
      setRecLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header & Main Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <GraduationCap className="w-7 h-7 text-indigo-400" />
            Learning Agent & Study Mentor
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Track learning goals, study sessions, and receive daily local AI study recommendations.
          </p>
        </div>

        <button
          onClick={() => setIsGoalModalOpen(true)}
          className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-medium transition-all shadow-lg shadow-indigo-600/25"
        >
          <Plus className="w-4 h-4" />
          <span>New Goal</span>
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Active Goals</span>
            <Target className="w-5 h-5 text-indigo-400" />
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-white">{activeGoalsCount}</span>
            <span className="text-xs text-slate-500">{completedGoalsCount} completed</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Study Time</span>
            <Clock className="w-5 h-5 text-cyan-400" />
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-white">{totalLoggedHours.toFixed(1)} <span className="text-base font-normal text-slate-400">hrs</span></span>
            <span className="text-xs text-cyan-400 font-medium">Logged</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Resources</span>
            <BookOpen className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-white">{totalResources}</span>
            <span className="text-xs text-emerald-400 font-medium">Tracked</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Completed Goals</span>
            <Award className="w-5 h-5 text-amber-400" />
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-white">{completedGoalsCount}</span>
            <span className="text-xs text-amber-400 font-medium">Milestones</span>
          </div>
        </div>
      </div>

      {/* AI Recommendation Card */}
      <div className="bg-gradient-to-r from-indigo-950/60 via-slate-900/80 to-purple-950/40 border border-indigo-500/30 rounded-2xl p-6 relative overflow-hidden backdrop-blur-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
              <h2 className="text-lg font-bold text-white">AI Study Assistant & Recommendation</h2>
            </div>
            <p className="text-sm text-slate-300">
              Select your available free time today. Your local Ollama AI will inspect your active goals, resources, and current progress to tell you what to study next.
            </p>
            <div className="flex items-center space-x-3 pt-2">
              <span className="text-xs text-slate-400 font-medium">Free Time:</span>
              {[15, 30, 45, 60, 90].map((mins) => (
                <button
                  key={mins}
                  onClick={() => setAvailableMinutes(mins)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    availableMinutes === mins
                      ? "bg-indigo-600 text-white border border-indigo-400 shadow"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  {mins} min
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleFetchRecommendation}
            disabled={recLoading}
            className="flex items-center justify-center space-x-2 px-5 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-sm font-semibold transition-all shadow-lg shadow-indigo-600/30 whitespace-nowrap disabled:opacity-50"
          >
            {recLoading ? (
              <Clock className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>{recLoading ? "Analyzing..." : "Get AI Recommendation"}</span>
          </button>
        </div>

        {/* Recommendation Output Display */}
        {recommendation && (
          <div className="mt-6 pt-5 border-t border-indigo-500/20 bg-slate-950/60 rounded-xl p-4 text-sm text-slate-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                <Target className="w-4 h-4" /> Recommended Focus
              </span>
              <span className="text-xs text-slate-400">{recommendation.suggested_duration_minutes} min target</span>
            </div>
            <h3 className="font-semibold text-white text-base mb-1">{recommendation.recommended_action}</h3>
            <p className="text-xs text-slate-300 leading-relaxed mt-1">{recommendation.reasoning}</p>
          </div>
        )}
      </div>

      {/* Goals Grid */}
      <div>
        <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Layers className="w-5 h-5 text-indigo-400" />
          Active & Tracked Learning Goals
        </h2>

        {goals.length === 0 ? (
          <div className="text-center py-12 bg-slate-900/40 border border-slate-800 rounded-2xl">
            <GraduationCap className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-slate-300">No learning goals defined yet</h3>
            <p className="text-slate-500 text-sm mt-1 mb-4">Add your first goal to start tracking progress and receiving recommendations.</p>
            <button
              onClick={() => setIsGoalModalOpen(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-medium transition-all"
            >
              Create Goal
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {goals.map((goal) => {
              const progressPct = Math.min(100, Math.round((goal.logged_hours / Math.max(goal.target_hours, 0.1)) * 100));

              return (
                <div
                  key={goal.id}
                  className="bg-slate-900/70 border border-slate-800 hover:border-slate-700 rounded-2xl p-6 transition-all space-y-5 flex flex-col justify-between"
                >
                  <div>
                    {/* Goal Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                            {goal.category}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              goal.status === "completed"
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                : goal.status === "paused"
                                ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                                : "bg-slate-800 text-slate-300"
                            }`}
                          >
                            {goal.status}
                          </span>
                        </div>
                        <h3 className="text-xl font-bold text-white mt-2">{goal.title}</h3>
                        {goal.description && <p className="text-sm text-slate-400 mt-1">{goal.description}</p>}
                      </div>

                      <button
                        onClick={() => onDeleteGoal(goal.id)}
                        className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg hover:bg-rose-500/10 transition-all"
                        title="Delete Goal"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Progress Bar */}
                    <div className="mt-5 space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Progress: {goal.logged_hours.toFixed(1)} / {goal.target_hours} hrs</span>
                        <span className="font-semibold text-indigo-400">{progressPct}%</span>
                      </div>
                      <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800">
                        <div
                          className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full transition-all duration-500"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>

                    {/* Resources List */}
                    <div className="mt-5 pt-4 border-t border-slate-800/80">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5" /> Resources ({goal.resources?.length || 0})
                        </h4>
                        <button
                          onClick={() => {
                            setSelectedGoalId(goal.id);
                            setIsResourceModalOpen(true);
                          }}
                          className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add Resource
                        </button>
                      </div>

                      {goal.resources && goal.resources.length > 0 ? (
                        <div className="space-y-2">
                          {goal.resources.map((res) => (
                            <div
                              key={res.id}
                              className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/60 text-xs text-slate-300"
                            >
                              <div className="flex items-center space-x-2 min-w-0">
                                <button
                                  onClick={() =>
                                    onUpdateResourceStatus(
                                      res.id,
                                      res.status === "completed" ? "pending" : "completed"
                                    )
                                  }
                                  className={`w-4 h-4 rounded flex items-center justify-center border ${
                                    res.status === "completed"
                                      ? "bg-emerald-500 border-emerald-500 text-slate-950"
                                      : "border-slate-700 text-transparent hover:border-slate-500"
                                  }`}
                                >
                                  ✓
                                </button>
                                <span className={`truncate font-medium ${res.status === "completed" ? "line-through text-slate-500" : ""}`}>
                                  {res.title}
                                </span>
                                <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-800 text-slate-400 capitalize">
                                  {res.resource_type}
                                </span>
                              </div>

                              <div className="flex items-center space-x-2 shrink-0">
                                {res.url && (
                                  <a
                                    href={res.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-slate-400 hover:text-indigo-400"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                  </a>
                                )}
                                <button
                                  onClick={() => onDeleteResource(res.id)}
                                  className="text-slate-500 hover:text-rose-400"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500 italic">No resources attached yet.</p>
                      )}
                    </div>
                  </div>

                  {/* Actions Footer */}
                  <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                    <span className="text-xs text-slate-500">
                      {goal.sessions?.length || 0} study sessions logged
                    </span>
                    <button
                      onClick={() => {
                        setSelectedGoalId(goal.id);
                        setIsSessionModalOpen(true);
                      }}
                      className="flex items-center space-x-1.5 px-3 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 rounded-lg text-xs font-semibold transition-all"
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>Log Session</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* --- MODAL: CREATE GOAL --- */}
      {isGoalModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-indigo-400" /> New Learning Goal
              </h3>
              <button onClick={() => setIsGoalModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateGoalSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Goal Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Master System Design Architecture"
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Category</label>
                <input
                  type="text"
                  placeholder="e.g. Engineering, Design, AI"
                  value={goalCategory}
                  onChange={(e) => setGoalCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Target Hours</label>
                <input
                  type="number"
                  min="1"
                  step="0.5"
                  value={goalTargetHours}
                  onChange={(e) => setGoalTargetHours(parseFloat(e.target.value) || 10)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Optional details or target topics..."
                  value={goalDesc}
                  onChange={(e) => setGoalDesc(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsGoalModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-medium shadow-md shadow-indigo-600/30"
                >
                  Create Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL: ADD RESOURCE --- */}
      {isResourceModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-emerald-400" /> Add Learning Resource
              </h3>
              <button onClick={() => setIsResourceModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateResourceSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Resource Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Designing Data-Intensive Applications"
                  value={resTitle}
                  onChange={(e) => setResTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Resource Type</label>
                <select
                  value={resType}
                  onChange={(e: any) => setResType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="course">Course</option>
                  <option value="book">Book</option>
                  <option value="article">Article</option>
                  <option value="video">Video</option>
                  <option value="doc">Documentation</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">URL (Optional)</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={resUrl}
                  onChange={(e) => setResUrl(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsResourceModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-medium shadow-md shadow-emerald-600/30"
                >
                  Add Resource
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL: LOG SESSION --- */}
      {isSessionModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-cyan-400" /> Log Study Session
              </h3>
              <button onClick={() => setIsSessionModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleLogSessionSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Duration (Minutes) *</label>
                <input
                  type="number"
                  min="5"
                  step="5"
                  required
                  value={sessionDuration}
                  onChange={(e) => setSessionDuration(parseInt(e.target.value) || 30)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Notes / Key Takeaways</label>
                <textarea
                  rows={3}
                  placeholder="What did you learn during this session?"
                  value={sessionNotes}
                  onChange={(e) => setSessionNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsSessionModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-medium shadow-md shadow-cyan-600/30"
                >
                  Log Study Time
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

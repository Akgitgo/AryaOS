"use client";

import React, { useState } from "react";
import { CheckSquare, Plus, Trash2, CheckCircle, Clock, AlertCircle, Edit3, X } from "lucide-react";

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: "low" | "medium" | "high" | "urgent";
  status: "pending" | "in_progress" | "completed";
  due_date?: string;
  estimated_effort?: string;
  project?: string;
}

interface TaskBoardProps {
  tasks: Task[];
  onCreateTask: (task: Partial<Task>) => void;
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
  onCompleteTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

export const TaskBoard: React.FC<TaskBoardProps> = ({
  tasks,
  onCreateTask,
  onUpdateTask,
  onCompleteTask,
  onDeleteTask
}) => {
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high" | "urgent">("medium");
  const [dueDate, setDueDate] = useState("");
  const [effort, setEffort] = useState("");
  const [project, setProject] = useState("general");

  const openCreateModal = () => {
    setEditingTask(null);
    setTitle("");
    setDescription("");
    setPriority("medium");
    setDueDate("");
    setEffort("");
    setProject("general");
    setIsModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description || "");
    setPriority(task.priority);
    setDueDate(task.due_date || "");
    setEffort(task.estimated_effort || "");
    setProject(task.project || "general");
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (editingTask) {
      onUpdateTask(editingTask.id, {
        title,
        description,
        priority,
        due_date: dueDate || undefined,
        estimated_effort: effort || undefined,
        project
      });
    } else {
      onCreateTask({
        title,
        description,
        priority,
        status: "pending",
        due_date: dueDate || undefined,
        estimated_effort: effort || undefined,
        project
      });
    }

    setIsModalOpen(false);
  };

  const filteredTasks = tasks.filter(t => {
    if (filterStatus === "all") return true;
    return t.status === filterStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <CheckSquare className="w-7 h-7 text-indigo-400" />
            <span>Task Management</span>
          </h2>
          <p className="text-sm text-slate-400">Organize and track your daily priorities & system objectives.</p>
        </div>

        <button
          onClick={openCreateModal}
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 transition-all shadow-lg shadow-indigo-600/30 self-start sm:self-auto"
        >
          <Plus className="w-5 h-5" />
          <span>New Task</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex space-x-2 border-b border-slate-800 pb-3">
        {[
          { id: "all", label: "All Tasks", count: tasks.length },
          { id: "pending", label: "Pending", count: tasks.filter(t => t.status === "pending").length },
          { id: "in_progress", label: "In Progress", count: tasks.filter(t => t.status === "in_progress").length },
          { id: "completed", label: "Completed", count: tasks.filter(t => t.status === "completed").length },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setFilterStatus(tab.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              filterStatus === tab.id
                ? "bg-slate-800 text-indigo-300 border border-slate-700"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {tab.label} <span className="ml-1 text-xs opacity-60">({tab.count})</span>
          </button>
        ))}
      </div>

      {/* Tasks List */}
      {filteredTasks.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center text-slate-500">
          No tasks found matching current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredTasks.map(task => (
            <div
              key={task.id}
              className={`glass-panel glass-panel-hover rounded-2xl p-5 border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
                task.status === "completed" ? "opacity-60 bg-slate-950/40" : ""
              }`}
            >
              <div className="flex items-start space-x-4 flex-1">
                <button
                  onClick={() => onCompleteTask(task.id)}
                  title={task.status === "completed" ? "Mark incomplete" : "Complete Task"}
                  className={`mt-1 w-6 h-6 rounded-lg border flex items-center justify-center transition-all ${
                    task.status === "completed"
                      ? "bg-emerald-500 border-emerald-500 text-slate-950"
                      : "border-slate-600 hover:border-indigo-400 text-transparent"
                  }`}
                >
                  <CheckCircle className="w-4 h-4" />
                </button>

                <div className="space-y-1">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className={`text-base font-semibold ${task.status === "completed" ? "line-through text-slate-400" : "text-white"}`}>
                      {task.title}
                    </span>
                    <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold uppercase ${
                      task.priority === "urgent" ? "bg-rose-500/20 text-rose-300 border border-rose-500/30" :
                      task.priority === "high" ? "bg-amber-500/20 text-amber-300 border border-amber-500/30" :
                      task.priority === "medium" ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30" :
                      "bg-slate-800 text-slate-400 border border-slate-700"
                    }`}>
                      {task.priority}
                    </span>
                    {task.project && (
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-900 text-slate-400 border border-slate-800">
                        {task.project}
                      </span>
                    )}
                  </div>

                  {task.description && (
                    <p className="text-sm text-slate-400">{task.description}</p>
                  )}

                  <div className="flex items-center gap-4 text-xs text-slate-500 pt-1">
                    {task.due_date && <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> Due: {task.due_date}</span>}
                    {task.estimated_effort && <span>Effort: {task.estimated_effort}</span>}
                    <span className="capitalize">Status: {task.status.replace("_", " ")}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-2 self-end md:self-auto">
                <button
                  onClick={() => openEditModal(task)}
                  className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-all"
                  title="Edit task"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDeleteTask(task.id)}
                  className="p-2 rounded-lg bg-slate-900 hover:bg-rose-950/40 text-slate-400 hover:text-rose-400 border border-slate-800 transition-all"
                  title="Delete task"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="glass-panel w-full max-w-lg rounded-2xl p-6 border border-slate-800 shadow-2xl relative space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white">
                {editingTask ? "Edit Task" : "Create New Task"}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Task title..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Task details and instructions..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Priority</label>
                  <select
                    value={priority}
                    onChange={e => setPriority(e.target.value as any)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Project</label>
                  <input
                    type="text"
                    value={project}
                    onChange={e => setProject(e.target.value)}
                    placeholder="e.g. core, learning"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={e => setDueDate(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Estimated Effort</label>
                  <input
                    type="text"
                    value={effort}
                    onChange={e => setEffort(e.target.value)}
                    placeholder="e.g. 30m, 2h"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-400 hover:bg-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-xl font-medium transition-all"
                >
                  {editingTask ? "Save Changes" : "Create Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

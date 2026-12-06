"use client";

import React, { useState } from "react";
import {
  Navigation,
  MapPin,
  Clock,
  Plus,
  Trash2,
  ExternalLink,
  Sparkles,
  Cpu,
  CloudRain,
  Sun,
  Calendar,
  X,
  Compass,
  CheckCircle2,
} from "lucide-react";

export interface CommuteLog {
  id: string;
  route_name: string;
  origin: string;
  destination: string;
  departure_time: string;
  day_of_week: string;
  distance_km: number;
  actual_duration_minutes: number;
  weather_condition: string;
  commute_date: string;
  created_at: string;
}

export interface CommutePrediction {
  route_name: string;
  origin: string;
  destination: string;
  predicted_duration_minutes: number;
  baseline_mae_minutes: number;
  model_mae_minutes: number;
  model_deployed: boolean;
  model_type: string;
  training_sample_size: number;
  google_maps_url: string;
  explanation: string;
}

export interface CommuteSummary {
  total_logs: number;
  active_routes_count: number;
  average_duration_minutes: number;
  best_route?: string;
  routes_summary: Record<string, { avg_duration: number; logs_count: number }>;
}

interface CommuteTrackerProps {
  logs: CommuteLog[];
  summary: CommuteSummary | null;
  onLogCommute: (log: Partial<CommuteLog>) => Promise<void>;
  onDeleteLog: (id: string) => Promise<void>;
  onPredictTravelTime: (req: {
    route_name: string;
    departure_time: string;
    day_of_week: string;
    weather_condition: string;
  }) => Promise<CommutePrediction | null>;
}

export const CommuteTracker: React.FC<CommuteTrackerProps> = ({
  logs,
  summary,
  onLogCommute,
  onDeleteLog,
  onPredictTravelTime,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRouteFilter, setSelectedRouteFilter] = useState("all");

  // Predictor Form State
  const [predRouteName, setPredRouteName] = useState<string>("Home -> Office");
  const [predDepartureTime, setPredDepartureTime] = useState<string>("08:30");
  const [predDayOfWeek, setPredDayOfWeek] = useState<string>("Monday");
  const [predWeather, setPredWeather] = useState<string>("Clear");
  const [predictionResult, setPredictionResult] = useState<CommutePrediction | null>(null);
  const [predictLoading, setPredictLoading] = useState(false);

  // New Log Form State
  const [routeName, setRouteName] = useState("Home -> Office");
  const [origin, setOrigin] = useState("Koramangala, Bengaluru");
  const [destination, setDestination] = useState("Indiranagar, Bengaluru");
  const [departureTime, setDepartureTime] = useState("08:30");
  const [dayOfWeek, setDayOfWeek] = useState("Monday");
  const [distanceKm, setDistanceKm] = useState(8.5);
  const [actualDuration, setActualDuration] = useState(30);
  const [weatherCondition, setWeatherCondition] = useState("Clear");
  const [commuteDate, setCommuteDate] = useState(new Date().toISOString().split("T")[0]);

  const uniqueRoutes = Array.from(new Set(logs.map((l) => l.route_name)));
  if (uniqueRoutes.length > 0 && !uniqueRoutes.includes(predRouteName)) {
    // Sync default predictor route if available
  }

  const handleCreateLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!routeName.trim() || !origin.trim() || !destination.trim() || actualDuration <= 0) return;

    await onLogCommute({
      route_name: routeName,
      origin,
      destination,
      departure_time: departureTime,
      day_of_week: dayOfWeek,
      distance_km: distanceKm,
      actual_duration_minutes: actualDuration,
      weather_condition: weatherCondition,
      commute_date: commuteDate,
    });

    setIsModalOpen(false);
  };

  const handleRunPrediction = async () => {
    setPredictLoading(true);
    try {
      const res = await onPredictTravelTime({
        route_name: predRouteName,
        departure_time: predDepartureTime,
        day_of_week: predDayOfWeek,
        weather_condition: predWeather,
      });
      setPredictionResult(res);
    } catch (e) {
      console.error("Prediction error:", e);
    } finally {
      setPredictLoading(false);
    }
  };

  const filteredLogs = logs.filter((l) => {
    if (selectedRouteFilter !== "all" && l.route_name !== selectedRouteFilter) return false;
    return true;
  });

  return (
    <div className="space-y-8">
      {/* Header & Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Navigation className="w-7 h-7 text-cyan-400" />
            Commute Intelligence & Local Predictive Model
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Log commute history, predict travel times with local ML (`HistGradientBoosting`), and compare Model MAE vs Baseline MAE.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-sm font-medium transition-all shadow-lg shadow-cyan-600/25"
        >
          <Plus className="w-4 h-4" />
          <span>Log Commute</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Commute Logs</span>
            <Compass className="w-5 h-5 text-cyan-400" />
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-white">{summary?.total_logs || 0}</span>
            <span className="text-xs text-slate-500">{summary?.active_routes_count || 0} active routes</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Avg Travel Duration</span>
            <Clock className="w-5 h-5 text-indigo-400" />
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-white">{summary?.average_duration_minutes || 0} <span className="text-base font-normal text-slate-400">min</span></span>
            <span className="text-xs text-indigo-400 font-medium">Overall Route Mean</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Primary Route</span>
            <MapPin className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-xl font-bold text-white truncate max-w-[140px]">{summary?.best_route || "N/A"}</span>
            <span className="text-xs text-emerald-400 font-medium">Active</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Predictive Engine</span>
            <Cpu className="w-5 h-5 text-amber-400" />
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-xl font-bold text-white">Baseline vs ML</span>
            <span className="text-xs text-amber-400 font-medium">Model MAE</span>
          </div>
        </div>
      </div>

      {/* AI Commute Predictor Card */}
      <div className="bg-gradient-to-r from-cyan-950/60 via-slate-900/80 to-indigo-950/40 border border-cyan-500/30 rounded-2xl p-6 relative overflow-hidden backdrop-blur-xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-cyan-400 animate-pulse" />
              <h2 className="text-lg font-bold text-white">AI Travel Time Predictor & Navigation</h2>
            </div>
            <p className="text-sm text-slate-300">
              Evaluate commute travel times for any departure time, weather, and day of week. Compares local ML Model MAE vs Baseline Mean error.
            </p>
          </div>

          <button
            onClick={handleRunPrediction}
            disabled={predictLoading}
            className="flex items-center justify-center space-x-2 px-5 py-3 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white rounded-xl text-sm font-semibold transition-all shadow-lg shadow-cyan-600/30 whitespace-nowrap disabled:opacity-50"
          >
            {predictLoading ? <Clock className="w-4 h-4 animate-spin" /> : <Navigation className="w-4 h-4" />}
            <span>{predictLoading ? "Predicting..." : "Predict Travel Duration"}</span>
          </button>
        </div>

        {/* Predictor Input Form */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Route Name</label>
            <input
              type="text"
              value={predRouteName}
              onChange={(e) => setPredRouteName(e.target.value)}
              placeholder="e.g. Home -> Office"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Departure Time</label>
            <input
              type="time"
              value={predDepartureTime}
              onChange={(e) => setPredDepartureTime(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Day of Week</label>
            <select
              value={predDayOfWeek}
              onChange={(e) => setPredDayOfWeek(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
            >
              {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Weather Condition</label>
            <select
              value={predWeather}
              onChange={(e) => setPredWeather(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
            >
              {["Clear", "Foggy", "Rainy", "Heavy Rain"].map((w) => (
                <option key={w} value={w}>{w}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Prediction Results Display */}
        {predictionResult && (
          <div className="pt-5 border-t border-cyan-500/20 bg-slate-950/70 rounded-xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                  <Clock className="w-4 h-4" /> Predicted Travel Time
                </span>
                <div className="text-3xl font-extrabold text-white mt-1">
                  {predictionResult.predicted_duration_minutes.toFixed(1)} <span className="text-lg font-normal text-slate-400">minutes</span>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                  predictionResult.model_deployed
                    ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                    : "bg-amber-500/10 text-amber-300 border-amber-500/30"
                }`}>
                  {predictionResult.model_deployed ? "Model Deployed (Model MAE < Baseline MAE)" : "Baseline Mean Retained"}
                </span>

                <a
                  href={predictionResult.google_maps_url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md transition-all"
                >
                  <span>Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">{predictionResult.explanation}</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs text-slate-400 border-t border-slate-800">
              <div>Engine: <strong className="text-white">{predictionResult.model_type}</strong></div>
              <div>Training Samples: <strong className="text-white">{predictionResult.training_sample_size}</strong></div>
              <div>Baseline MAE: <strong className="text-cyan-400">{predictionResult.baseline_mae_minutes} min</strong></div>
              <div>Model MAE: <strong className="text-emerald-400">{predictionResult.model_mae_minutes} min</strong></div>
            </div>
          </div>
        )}
      </div>

      {/* Commute History Table */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-4 backdrop-blur-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Compass className="w-4 h-4 text-cyan-400" /> Commute Logs History
          </h2>

          <div className="flex items-center space-x-3">
            <select
              value={selectedRouteFilter}
              onChange={(e) => setSelectedRouteFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-cyan-500"
            >
              <option value="all">All Routes</option>
              {uniqueRoutes.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="text-center py-12 text-slate-500 text-sm">
            No commute logs recorded. Log your first commute using the button above!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/60 text-slate-400 font-semibold border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Route Name</th>
                  <th className="py-3 px-4">Departure</th>
                  <th className="py-3 px-4">Day & Weather</th>
                  <th className="py-3 px-4">Distance</th>
                  <th className="py-3 px-4">Actual Duration</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/40 transition-all">
                    <td className="py-3 px-4 font-medium text-slate-400">{log.commute_date}</td>
                    <td className="py-3 px-4 font-bold text-white">{log.route_name}</td>
                    <td className="py-3 px-4 font-semibold text-cyan-400">{log.departure_time}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-medium">
                        {log.day_of_week} ({log.weather_condition})
                      </span>
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-300">{log.distance_km} km</td>
                    <td className="py-3 px-4 font-extrabold text-emerald-400">{log.actual_duration_minutes} min</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => onDeleteLog(log.id)}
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

      {/* --- MODAL: LOG COMMUTE --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Navigation className="w-5 h-5 text-cyan-400" /> Log Completed Commute
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateLogSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Route Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Home -> Office"
                  value={routeName}
                  onChange={(e) => setRouteName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Origin *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Koramangala"
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Destination *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Indiranagar"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Departure Time</label>
                  <input
                    type="time"
                    value={departureTime}
                    onChange={(e) => setDepartureTime(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Day of Week</label>
                  <select
                    value={dayOfWeek}
                    onChange={(e) => setDayOfWeek(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                  >
                    {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Distance (km)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={distanceKm}
                    onChange={(e) => setDistanceKm(parseFloat(e.target.value) || 5.0)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Actual Duration (min) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={actualDuration}
                    onChange={(e) => setActualDuration(parseInt(e.target.value) || 20)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Weather Condition</label>
                <select
                  value={weatherCondition}
                  onChange={(e) => setWeatherCondition(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                >
                  {["Clear", "Foggy", "Rainy", "Heavy Rain"].map((w) => (
                    <option key={w} value={w}>{w}</option>
                  ))}
                </select>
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
                  className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-medium shadow-md shadow-cyan-600/30"
                >
                  Save Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

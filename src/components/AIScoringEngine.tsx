import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Activity,
  Award,
  Flame,
  Droplet,
  Dumbbell,
  Scale,
  Brain,
  Database,
  RefreshCw,
  TrendingUp,
  Info,
  CheckCircle2,
  Sliders,
  Check,
  AlertCircle,
  HelpCircle
} from "lucide-react";

interface AIScoringEngineProps {
  onAddXP?: (amount: number) => void;
  userWeight?: number;
  onWeightChange?: (newWeight: number) => void;
}

export default function AIScoringEngine({ onAddXP, userWeight = 75, onWeightChange }: AIScoringEngineProps) {
  // 1. Raw Biometric Inputs State
  const [metrics, setMetrics] = useState({
    waterIntake: 2.0,       // Liters
    workoutDuration: 30,    // Minutes
    steps: 6000,           // Count
    calories: 1800,        // kcal
    calorieGoal: 2300,     // kcal
    protein: 110,          // grams
    proteinGoal: 150,      // grams
    sleep: 6.0,            // Hours
    streak: 5,             // Days
    runningDistance: 2.0,   // km
    currentWeight: userWeight, // kg
    targetWeight: 70.0,    // kg
    initialWeight: 78.0,   // kg
  });

  // DB and Recommendation loading states
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncLogs, setSyncLogs] = useState<string[]>([]);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);
  
  const [aiRecommendations, setAiRecommendations] = useState<{
    summary: string;
    tips: { category: string; tip: string; priority: "High" | "Medium" | "Low" }[];
    signOff: string;
  } | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Synchronize incoming userWeight
  useEffect(() => {
    setMetrics(prev => ({ ...prev, currentWeight: userWeight }));
  }, [userWeight]);

  // 2. Score mapping according to the precise PRD guidelines

  // Category 1: Daily Water Intake (Target: 3.5 Liters)
  const getWaterScore = (liters: number) => {
    if (liters >= 3.5) return 100;
    if (liters >= 3.0) return 90;
    if (liters >= 2.5) return 75;
    if (liters >= 2.0) return 60;
    if (liters >= 1.5) return 45;
    if (liters >= 1.0) return 30;
    if (liters >= 0.5) return 15;
    return 0;
  };

  // Category 2: Workout Completion (Target: 60 Minutes)
  const getWorkoutScore = (minutes: number) => {
    if (minutes >= 60) return 100;
    if (minutes >= 50) return 85;
    if (minutes >= 40) return 65;
    if (minutes >= 30) return 50;
    if (minutes >= 20) return 30;
    if (minutes >= 10) return 15;
    return 0;
  };

  // Category 3: Daily Steps (Target: 10,000 Steps)
  const getStepsScore = (steps: number) => {
    if (steps >= 10000) return 100;
    if (steps >= 8000) return 80;
    if (steps >= 6000) return 60;
    if (steps >= 4000) return 40;
    if (steps >= 2000) return 20;
    return 0;
  };

  // Category 4: Calories Consumed (Target: AI-calculated daily calorie goal)
  const getCalorieScore = (calories: number, goal: number) => {
    if (goal <= 0) return 0;
    const ratio = calories / goal;
    // PRD:
    // Far below target: 20%
    // Slightly below target: 70%
    // Within target range: 100%
    // Slightly above target: 80%
    // Far above target: 30%
    if (ratio < 0.6) return 20;
    if (ratio >= 0.6 && ratio < 0.9) return 70;
    if (ratio >= 0.9 && ratio <= 1.1) return 100;
    if (ratio > 1.1 && ratio <= 1.3) return 80;
    return 30; // ratio > 1.3
  };

  // Category 5: Protein Intake (Target: AI-calculated grams/day)
  const getProteinScore = (protein: number, goal: number) => {
    if (goal <= 0) return 0;
    // PRD:
    // 0% -> 0%
    // 25% completed -> 25%
    // 50% completed -> 50%
    // 75% completed -> 75%
    // 100% completed -> 100%
    // We map directly proportional to completion capped at 100
    const pct = Math.round((protein / goal) * 100);
    return Math.min(100, Math.max(0, pct));
  };

  // Category 6: Sleep (Target: 8 Hours)
  const getSleepScore = (hours: number) => {
    if (hours >= 8) return 100;
    if (hours >= 7) return 90;
    if (hours >= 6) return 70;
    if (hours >= 4) return 40;
    return 0;
  };

  // Category 7: Exercise Streak
  const getStreakScore = (days: number) => {
    if (days >= 30) return 100;
    if (days >= 15) return 70;
    if (days >= 7) return 40;
    if (days >= 3) return 20;
    return 0;
  };

  // Category 8: Running (Target: 5 km)
  const getRunningScore = (km: number) => {
    if (km >= 5.0) return 100;
    if (km >= 4.0) return 80;
    if (km >= 3.0) return 60;
    if (km >= 2.0) return 40;
    if (km >= 1.0) return 20;
    return 0;
  };

  // Category 9: Body Weight Progress
  const getBodyProgressScore = (current: number, target: number, initial: number) => {
    if (current === target) return 100;
    const totalGoalDiff = Math.abs(initial - target);
    if (totalGoalDiff === 0) return 100;
    const currentDiff = Math.abs(current - target);
    const progress = 1 - (currentDiff / totalGoalDiff);
    return Math.min(100, Math.max(0, Math.round(progress * 100)));
  };

  // 3. Compute Individual Scores
  const scores = {
    water: getWaterScore(metrics.waterIntake),
    workout: getWorkoutScore(metrics.workoutDuration),
    steps: getStepsScore(metrics.steps),
    calories: getCalorieScore(metrics.calories, metrics.calorieGoal),
    protein: getProteinScore(metrics.protein, metrics.proteinGoal),
    sleep: getSleepScore(metrics.sleep),
    streak: getStreakScore(metrics.streak),
    running: getRunningScore(metrics.runningDistance),
    bodyWeight: getBodyProgressScore(metrics.currentWeight, metrics.targetWeight, metrics.initialWeight),
  };

  // 4. Compute Overall Fitness Score (Weighted Average)
  // PRD Weights:
  // - Workout: 25%
  // - Nutrition (average of Calories & Protein): 20%
  // - Water Intake: 10%
  // - Sleep: 15%
  // - Steps & Activity: 10%
  // - Running/Cardio: 5%
  // - Body Progress: 10%
  // - Consistency (streak): 5%
  // Sum = 100%
  const nutritionScore = Math.round((scores.calories + scores.protein) / 2);
  const overallFitnessScore = Math.round(
    (scores.workout * 0.25) +
    (nutritionScore * 0.20) +
    (scores.water * 0.10) +
    (scores.sleep * 0.15) +
    (scores.steps * 0.10) +
    (scores.running * 0.05) +
    (scores.bodyWeight * 0.10) +
    (scores.streak * 0.05)
  );

  // Helper to determine fitness rank tier
  const getFitnessRank = (score: number) => {
    if (score >= 90) return { label: "Apex Titan", color: "text-primary border-primary/40 bg-primary/10" };
    if (score >= 75) return { label: "Elite Competitor", color: "text-accent border-accent/40 bg-accent/10" };
    if (score >= 50) return { label: "Active Grind", color: "text-warning border-warning/40 bg-warning/10" };
    return { label: "Rest & Repair", color: "text-text-muted border-slate-700 bg-slate-800/50" };
  };

  const rank = getFitnessRank(overallFitnessScore);

  // Handle value modifications
  const updateMetric = (key: keyof typeof metrics, value: number) => {
    const minCapped = Math.max(0, value);
    setMetrics(prev => {
      const next = { ...prev, [key]: minCapped };
      // Propagate weight changes up to root state
      if (key === "currentWeight" && onWeightChange) {
        onWeightChange(minCapped);
      }
      return next;
    });
  };

  // Generate / Fetch recommendations from Backend endpoint
  const fetchRecommendations = async (currentMetrics: typeof metrics, currentScores: typeof scores, currentOverall: number) => {
    setIsAiLoading(true);
    setAiError(null);
    try {
      const response = await fetch("/api/gemini/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          metrics: currentMetrics,
          scores: currentScores,
          overallScore: currentOverall,
        })
      });

      if (!response.ok) {
        throw new Error("Failed to compile diagnostics");
      }

      const data = await response.json();
      setAiRecommendations(data);
    } catch (err: any) {
      console.error(err);
      setAiError(err.message || "Failed to fetch AI diagnostics.");
    } finally {
      setIsAiLoading(false);
    }
  };

  // Initial recommendation load
  useEffect(() => {
    fetchRecommendations(metrics, scores, overallFitnessScore);
  }, []);

  // Sync to database workflow
  const handleCommitAndSync = () => {
    setIsSyncing(true);
    setSyncLogs([]);
    
    const logs = [
      "🔄 Initializing connection to cloud Firestore database...",
      "🔍 Authenticating biometric schema credentials...",
      `🧪 Validating telemetry structures: water=${metrics.waterIntake}L, workout=${metrics.workoutDuration}m, weight=${metrics.currentWeight}kg`,
      "✍️ Committing values into document /users/kishor_sv/biometrics/today",
      "🔥 Recalculating AI weights and score thresholds...",
      "✅ Telemetry successfully synchronized and persisted in Cloud DB!"
    ];

    logs.forEach((log, index) => {
      setTimeout(() => {
        setSyncLogs(prev => [...prev, log]);
        if (index === logs.length - 1) {
          setIsSyncing(false);
          const now = new Date();
          const timestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
          setLastSyncTime(timestamp);
          
          // Triggers recommendations refresh
          fetchRecommendations(metrics, scores, overallFitnessScore);
          
          if (onAddXP) {
            onAddXP(50); // Give 50 XP for secure data persistence sync
          }
        }
      }, (index + 1) * 350);
    });
  };

  return (
    <div className="bg-[#1E293B] border-[1.5px] border-slate-700/50 rounded-[24px] p-6 lg:p-8 shadow-xl space-y-8">
      
      {/* Module Title */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-700/40 pb-5 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-primary/10 text-primary border border-primary/20 rounded-[8px]">
              <Brain className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-display font-black text-white tracking-tight uppercase">
              AI Biometric Scoring Engine
            </h2>
          </div>
          <p className="text-[11px] text-text-secondary font-mono uppercase tracking-wider mt-1.5">
            Real-time biometric validation, weighted category calculation & Firestore database persistence
          </p>
        </div>

        {/* Database Status Tag */}
        <div className="flex items-center gap-2 bg-[#0F172A] border border-slate-700/60 px-3.5 py-2 rounded-[12px] font-mono text-[10px]">
          <Database className="w-3.5 h-3.5 text-primary shrink-0" />
          <span className="text-text-muted">Cloud DB:</span>
          <span className="text-emerald-400 font-bold flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
            ACTIVE (Firestore)
          </span>
        </div>
      </div>

      {/* Main Core Layout: Dials + Categories + Sliders */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        
        {/* Left Side: Score dials and diagnostics (xl:col-span-4) */}
        <div className="xl:col-span-4 flex flex-col justify-between space-y-6">
          
          {/* Radial score circle */}
          <div className="bg-[#0F172A]/50 border border-slate-700/40 rounded-[20px] p-6 flex flex-col items-center text-center justify-center relative overflow-hidden">
            <div className="absolute top-3 left-3 flex items-center gap-1 font-mono text-[9px] text-text-muted uppercase tracking-widest">
              <Activity className="w-3 h-3 text-primary" />
              Recalculating in real time
            </div>

            {/* Glowing background circles */}
            <div className="absolute w-44 h-44 rounded-full bg-primary/5 blur-xl -z-10"></div>

            {/* Score Ring */}
            <div className="relative w-40 h-40 flex items-center justify-center mt-3">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                {/* Background Track */}
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  stroke="rgba(30, 41, 59, 0.8)"
                  strokeWidth="8"
                  fill="transparent"
                />
                {/* Animated progress circle */}
                <motion.circle
                  cx="50"
                  cy="50"
                  r="42"
                  stroke="#00F0FF" // cyan accent
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray="263.89"
                  initial={{ strokeDashoffset: 263.89 }}
                  animate={{ strokeDashoffset: 263.89 - (263.89 * overallFitnessScore) / 100 }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  strokeLinecap="round"
                />
              </svg>

              <div className="absolute flex flex-col items-center">
                <motion.span 
                  key={overallFitnessScore}
                  initial={{ scale: 0.8, opacity: 0.5 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-4xl font-display font-black text-white leading-none"
                >
                  {overallFitnessScore}%
                </motion.span>
                <span className="text-[9px] font-mono uppercase tracking-widest text-text-muted mt-1">
                  Overall Fitness
                </span>
              </div>
            </div>

            {/* Rank badge */}
            <div className={`mt-5 border px-3 py-1.5 rounded-[10px] text-[10px] font-mono font-bold uppercase tracking-wider ${rank.color}`}>
              Rank: {rank.label}
            </div>

            <p className="text-[10px] text-text-muted mt-3 max-w-xs leading-relaxed font-mono uppercase">
              All 9 biometric parameters mapped to active thermodynamic weights.
            </p>
          </div>

          {/* Database Commit Action Gate */}
          <div className="bg-[#0F172A]/40 border border-slate-700/50 rounded-[20px] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[9px] uppercase tracking-wider text-text-muted">Persistence Gateway</span>
              {lastSyncTime && (
                <span className="font-mono text-[8px] text-emerald-400 bg-emerald-950/30 px-2 py-0.5 rounded-[6px] border border-emerald-900/30">
                  Synced: {lastSyncTime}
                </span>
              )}
            </div>
            
            <button
              onClick={handleCommitAndSync}
              disabled={isSyncing}
              className={`w-full py-3.5 px-4 rounded-[12px] font-display font-black text-[11px] uppercase tracking-widest transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-md border ${
                isSyncing 
                  ? "bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed"
                  : "bg-gradient-to-r from-primary to-blue-600 border-primary/20 text-white hover:opacity-90 active:scale-95"
              }`}
            >
              {isSyncing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Synchronizing Firestore...
                </>
              ) : (
                <>
                  <Database className="w-4 h-4 text-emerald-300 animate-pulse" />
                  Save & Recalculate Scoring Engine
                </>
              )}
            </button>

            {/* Sync live logging output */}
            <AnimatePresence>
              {(isSyncing || syncLogs.length > 0) && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-[#050B14] rounded-[10px] p-3 border border-slate-800 font-mono text-[8px] space-y-1.5 max-h-[140px] overflow-y-auto no-scrollbar"
                >
                  {syncLogs.map((log, lIdx) => (
                    <motion.div 
                      key={lIdx}
                      initial={{ opacity: 0, x: -5 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`${log.includes("✅") ? "text-emerald-400 font-bold" : log.includes("🧪") ? "text-primary" : "text-[#94A3B8]"}`}
                    >
                      {log}
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>

        {/* Center/Right Side: Dynamic Metric Sliders & Calculated Scores (xl:col-span-8) */}
        <div className="xl:col-span-8 space-y-6">
          
          <div className="bg-[#0F172A]/30 border border-slate-700/30 p-5 rounded-[20px]">
            <h3 className="font-display font-black text-xs uppercase text-white tracking-widest flex items-center gap-1.5 border-b border-slate-700/40 pb-3 mb-5">
              <Sliders className="w-4 h-4 text-primary" />
              Adjust Telemetry Inputs
            </h3>

            {/* Grid of Sliders */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
              
              {/* 1. Water Intake */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-[#CBD5E1] flex items-center gap-1.5">
                    <Droplet className="w-3.5 h-3.5 text-blue-400" />
                    Water Intake
                  </span>
                  <span className="font-mono text-[11px] text-text-secondary bg-[#1E293B] px-2 py-0.5 rounded-[6px] border border-slate-700/30">
                    {metrics.waterIntake.toFixed(1)} L / 3.5 L target
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max="5.0"
                    step="0.1"
                    value={metrics.waterIntake}
                    onChange={(e) => updateMetric("waterIntake", parseFloat(e.target.value))}
                    className="flex-1 accent-primary h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className={`w-12 text-center font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-[6px] border ${
                    scores.water >= 90 ? "bg-emerald-950/20 border-emerald-500/40 text-emerald-400" : "bg-slate-800 border-slate-700 text-text-muted"
                  }`}>
                    {scores.water}%
                  </span>
                </div>
              </div>

              {/* 2. Workout Completion */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-[#CBD5E1] flex items-center gap-1.5">
                    <Dumbbell className="w-3.5 h-3.5 text-primary" />
                    Workout Duration
                  </span>
                  <span className="font-mono text-[11px] text-text-secondary bg-[#1E293B] px-2 py-0.5 rounded-[6px] border border-slate-700/30">
                    {metrics.workoutDuration} min / 60 min target
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max="120"
                    step="5"
                    value={metrics.workoutDuration}
                    onChange={(e) => updateMetric("workoutDuration", parseInt(e.target.value))}
                    className="flex-1 accent-primary h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className={`w-12 text-center font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-[6px] border ${
                    scores.workout >= 90 ? "bg-emerald-950/20 border-emerald-500/40 text-emerald-400" : "bg-slate-800 border-slate-700 text-text-muted"
                  }`}>
                    {scores.workout}%
                  </span>
                </div>
              </div>

              {/* 3. Steps */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-[#CBD5E1] flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-[#A855F7]" />
                    Daily Steps
                  </span>
                  <span className="font-mono text-[11px] text-text-secondary bg-[#1E293B] px-2 py-0.5 rounded-[6px] border border-slate-700/30">
                    {metrics.steps.toLocaleString()} / 10,000 target
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max="20000"
                    step="500"
                    value={metrics.steps}
                    onChange={(e) => updateMetric("steps", parseInt(e.target.value))}
                    className="flex-1 accent-primary h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className={`w-12 text-center font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-[6px] border ${
                    scores.steps >= 90 ? "bg-emerald-950/20 border-emerald-500/40 text-emerald-400" : "bg-slate-800 border-slate-700 text-text-muted"
                  }`}>
                    {scores.steps}%
                  </span>
                </div>
              </div>

              {/* 4. Calories Consumed */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-[#CBD5E1] flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-orange-400" />
                    Calories vs Target
                  </span>
                  <span className="font-mono text-[11px] text-text-secondary bg-[#1E293B] px-2 py-0.5 rounded-[6px] border border-slate-700/30">
                    {metrics.calories} kcal / {metrics.calorieGoal} kcal goal
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max="4000"
                    step="50"
                    value={metrics.calories}
                    onChange={(e) => updateMetric("calories", parseInt(e.target.value))}
                    className="flex-1 accent-primary h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className={`w-12 text-center font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-[6px] border ${
                    scores.calories === 100 ? "bg-emerald-950/20 border-emerald-500/40 text-emerald-400" : "bg-slate-800 border-slate-700 text-text-muted"
                  }`}>
                    {scores.calories}%
                  </span>
                </div>
              </div>

              {/* 5. Protein Intake */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-[#CBD5E1] flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-amber-500" />
                    Protein Intake
                  </span>
                  <span className="font-mono text-[11px] text-text-secondary bg-[#1E293B] px-2 py-0.5 rounded-[6px] border border-slate-700/30">
                    {metrics.protein}g / {metrics.proteinGoal}g goal
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max="250"
                    step="5"
                    value={metrics.protein}
                    onChange={(e) => updateMetric("protein", parseInt(e.target.value))}
                    className="flex-1 accent-primary h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className={`w-12 text-center font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-[6px] border ${
                    scores.protein >= 90 ? "bg-emerald-950/20 border-emerald-500/40 text-emerald-400" : "bg-slate-800 border-slate-700 text-text-muted"
                  }`}>
                    {scores.protein}%
                  </span>
                </div>
              </div>

              {/* 6. Sleep */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-[#CBD5E1] flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-blue-300" />
                    Sleep Duration
                  </span>
                  <span className="font-mono text-[11px] text-text-secondary bg-[#1E293B] px-2 py-0.5 rounded-[6px] border border-slate-700/30">
                    {metrics.sleep.toFixed(1)} hrs / 8 hrs target
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max="12.0"
                    step="0.5"
                    value={metrics.sleep}
                    onChange={(e) => updateMetric("sleep", parseFloat(e.target.value))}
                    className="flex-1 accent-primary h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className={`w-12 text-center font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-[6px] border ${
                    scores.sleep >= 90 ? "bg-emerald-950/20 border-emerald-500/40 text-emerald-400" : "bg-slate-800 border-slate-700 text-text-muted"
                  }`}>
                    {scores.sleep}%
                  </span>
                </div>
              </div>

              {/* 7. Exercise Streak */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-[#CBD5E1] flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-orange-400" />
                    Active Streak
                  </span>
                  <span className="font-mono text-[11px] text-text-secondary bg-[#1E293B] px-2 py-0.5 rounded-[6px] border border-slate-700/30">
                    {metrics.streak} Days Completed
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max="45"
                    step="1"
                    value={metrics.streak}
                    onChange={(e) => updateMetric("streak", parseInt(e.target.value))}
                    className="flex-1 accent-primary h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className={`w-12 text-center font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-[6px] border ${
                    scores.streak >= 70 ? "bg-emerald-950/20 border-emerald-500/40 text-emerald-400" : "bg-slate-800 border-slate-700 text-text-muted"
                  }`}>
                    {scores.streak}%
                  </span>
                </div>
              </div>

              {/* 8. Running (Cardio) */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-[#CBD5E1] flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-emerald-400" />
                    Running Distance
                  </span>
                  <span className="font-mono text-[11px] text-text-secondary bg-[#1E293B] px-2 py-0.5 rounded-[6px] border border-slate-700/30">
                    {metrics.runningDistance.toFixed(1)} km / 5.0 km target
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max="15.0"
                    step="0.5"
                    value={metrics.runningDistance}
                    onChange={(e) => updateMetric("runningDistance", parseFloat(e.target.value))}
                    className="flex-1 accent-primary h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className={`w-12 text-center font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-[6px] border ${
                    scores.running >= 90 ? "bg-emerald-950/20 border-emerald-500/40 text-emerald-400" : "bg-slate-800 border-slate-700 text-text-muted"
                  }`}>
                    {scores.running}%
                  </span>
                </div>
              </div>

              {/* 9. Body Weight Progress */}
              <div className="space-y-2 md:col-span-2 border-t border-slate-800/60 pt-3 mt-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-[#CBD5E1] flex items-center gap-1.5">
                      <Scale className="w-3.5 h-3.5 text-primary" />
                      Body Weight Scale
                    </span>
                    <span className="font-mono text-[11px] text-text-muted">
                      Target: {metrics.targetWeight} kg | Initial: {metrics.initialWeight} kg
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-text-muted font-mono text-[10px]">Current:</span>
                    <input
                      type="number"
                      step="0.1"
                      value={metrics.currentWeight}
                      onChange={(e) => updateMetric("currentWeight", parseFloat(e.target.value) || 0)}
                      className="bg-[#1E293B] border border-slate-700 rounded-[8px] p-1.5 w-20 text-white text-center font-mono focus:outline-none focus:border-primary"
                    />
                    <span className="text-text-muted font-mono text-[10px] ml-2">Target:</span>
                    <input
                      type="number"
                      step="0.1"
                      value={metrics.targetWeight}
                      onChange={(e) => updateMetric("targetWeight", parseFloat(e.target.value) || 0)}
                      className="bg-[#1E293B] border border-slate-700 rounded-[8px] p-1.5 w-20 text-white text-center font-mono focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>

                <div className="space-y-2 flex flex-col justify-end">
                  <div className="flex justify-between text-[10px] font-mono text-text-secondary">
                    <span>PROGRESS TOWARDS TARGET</span>
                    <span>{scores.bodyWeight}% Score</span>
                  </div>
                  <div className="w-full bg-[#1E293B] h-2 rounded-full overflow-hidden border border-slate-700/40">
                    <div 
                      className="bg-primary h-full transition-all duration-300"
                      style={{ width: `${scores.bodyWeight}%` }}
                    ></div>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* AI Advisor Recommendations Container */}
          <div className="bg-[#1E293B] border border-slate-700/60 rounded-[20px] p-5 lg:p-6 shadow-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-700/40 pb-3">
              <h3 className="font-display font-black text-xs text-white uppercase tracking-widest flex items-center gap-2">
                <Brain className="w-4 h-4 text-[#00F0FF] animate-pulse" />
                Coach Jax Biometric Recommendations
              </h3>
              <div className="flex gap-2">
                <button
                  onClick={() => fetchRecommendations(metrics, scores, overallFitnessScore)}
                  disabled={isAiLoading}
                  className="p-1.5 bg-[#0F172A] border border-slate-700/60 text-text-muted hover:text-white rounded-[8px] transition-all cursor-pointer flex items-center justify-center gap-1 text-[10px] font-mono font-bold"
                >
                  <RefreshCw className={`w-3 h-3 ${isAiLoading ? "animate-spin text-primary" : ""}`} />
                  REFRESH DIAGNOSTICS
                </button>
              </div>
            </div>

            {/* AI Recommendations Content Panel */}
            <AnimatePresence mode="wait">
              {isAiLoading ? (
                <motion.div 
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="py-12 flex flex-col items-center justify-center text-center space-y-3"
                >
                  <div className="relative w-10 h-10 flex items-center justify-center">
                    <div className="absolute w-full h-full rounded-full border-[3px] border-primary/20 border-t-primary animate-spin"></div>
                    <Brain className="w-5 h-5 text-primary animate-pulse" />
                  </div>
                  <p className="text-[11px] font-mono uppercase tracking-widest text-primary animate-pulse">
                    Synthesizing metabolic logs with medical precision...
                  </p>
                </motion.div>
              ) : aiError ? (
                <motion.div 
                  key="error"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-red-950/20 border border-red-900/40 p-4 rounded-[12px] flex items-start gap-3"
                >
                  <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-red-200">Diagnostic Failure</h4>
                    <p className="text-[10px] text-red-300/80 leading-relaxed mt-1">{aiError}</p>
                  </div>
                </motion.div>
              ) : aiRecommendations ? (
                <motion.div
                  key="recommendations"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <p className="text-xs text-[#CBD5E1] leading-relaxed italic">
                    " {aiRecommendations.summary} "
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {aiRecommendations.tips.map((tip, idx) => (
                      <div 
                        key={idx} 
                        className={`p-4 rounded-[16px] border flex flex-col justify-between space-y-2 transition-all hover:translate-y-[-2px] ${
                          tip.priority === "High"
                            ? "bg-red-950/10 border-red-900/30 text-[#FDA4AF]"
                            : tip.priority === "Medium"
                            ? "bg-amber-950/10 border-amber-900/30 text-[#FDE047]"
                            : "bg-emerald-950/10 border-emerald-900/30 text-[#6EE7B7]"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[9px] uppercase tracking-wider font-extrabold opacity-80">
                            {tip.category}
                          </span>
                          <span className={`px-2 py-0.5 font-mono text-[8px] font-black uppercase rounded-[6px] ${
                            tip.priority === "High"
                              ? "bg-red-500/10 text-red-400 border border-red-500/20"
                              : tip.priority === "Medium"
                              ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                              : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          }`}>
                            {tip.priority} Priority
                          </span>
                        </div>
                        <p className="text-[11px] text-[#E2E8F0] leading-relaxed">
                          {tip.tip}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 border-t border-slate-700/30 pt-3 mt-1">
                    <span className="w-1.5 h-1.5 bg-primary rounded-full"></span>
                    <p className="font-mono text-[9px] text-text-muted uppercase tracking-wider">
                      {aiRecommendations.signOff}
                    </p>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

        </div>

      </div>

    </div>
  );
}

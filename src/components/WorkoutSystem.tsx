import React, { useState } from "react";
import { WorkoutPlan, WorkoutPlanDay } from "../types";
import { Dumbbell, Calendar, HelpCircle, ChevronRight, CheckCircle2, ChevronDown, RefreshCw, Zap, Award } from "lucide-react";

interface WorkoutSystemProps {
  onEarnXP: (amount: number) => void;
}

export default function WorkoutSystem({ onEarnXP }: WorkoutSystemProps) {
  const [goal, setGoal] = useState("Muscle Building");
  const [level, setLevel] = useState("Intermediate");
  const [equipment, setEquipment] = useState("Full Gym");
  const [days, setDays] = useState(4);
  const [isLoading, setIsLoading] = useState(false);
  const [workoutPlan, setWorkoutPlan] = useState<WorkoutPlan | null>({
    title: "Apex Push-Pull-Legs Routine",
    overview: "A highly engineered Hypertrophy and Strength split designed to maximize myofibrillar protein synthesis.",
    recoveryTips: "Sleep 8+ hours. Consume 1.6g-2.2g of protein per kg of bodyweight. Perform active static stretches on rest days.",
    days: [
      {
        dayName: "Day 1: Upper Body Push",
        focus: "Chest, Shoulders, and Triceps focus",
        exercises: [
          { name: "Barbell Bench Press", sets: 4, reps: "6-8 reps", rest: "90s", coachingTip: "Keep shoulder blades squeezed flat against the bench." },
          { name: "Dumbbell Shoulder Press", sets: 3, reps: "8-10 reps", rest: "75s", coachingTip: "Brace your abs tightly; do not arch your lower back." },
          { name: "Dumbbell Lateral Raise", sets: 3, reps: "12-15 reps", rest: "60s", coachingTip: "Lead with your elbows, pouring water at the top." },
          { name: "Tricep Overhead Extension", sets: 3, reps: "10-12 reps", rest: "60s", coachingTip: "Keep elbows close to ears, full stretch at bottom." }
        ]
      },
      {
        dayName: "Day 2: Upper Body Pull",
        focus: "Lats, Upper Back, and Biceps focus",
        exercises: [
          { name: "Weighted Pull-Up", sets: 4, reps: "6-8 reps", rest: "90s", coachingTip: "Lead with your chest toward the bar, avoid swinging." },
          { name: "One-Arm Dumbbell Row", sets: 3, reps: "8-10 reps", rest: "75s", coachingTip: "Row the dumbbell towards your hip crease, not shoulder." },
          { name: "Lat Pulldown", sets: 3, reps: "10-12 reps", rest: "60s", coachingTip: "Pull with your elbows, squeeze shoulder blades together." },
          { name: "Dumbbell Bicep Curl", sets: 3, reps: "10-12 reps", rest: "60s", coachingTip: "Keep upper arms completely static; lock elbows." }
        ]
      },
      {
        dayName: "Day 3: Lower Body",
        focus: "Quads, Hamstrings, and Glutes focus",
        exercises: [
          { name: "Barbell Back Squat", sets: 4, reps: "6-8 reps", rest: "120s", coachingTip: "Drive knees outward, push floor away through your heels." },
          { name: "Barbell Deadlift", sets: 3, reps: "5 reps", rest: "150s", coachingTip: "Engage lats, keep spine flat, and push the floor away." },
          { name: "Dumbbell Lunge", sets: 3, reps: "10 reps each", rest: "60s", coachingTip: "Keep torso vertical, step directly straight forward." }
        ]
      }
    ]
  });

  const [expandedDay, setExpandedDay] = useState<number>(0);
  const [completedExercises, setCompletedExercises] = useState<Record<string, boolean>>({});

  const generateWorkout = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/gemini/workout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal,
          fitnessLevel: level,
          equipment,
          daysPerWeek: days,
        }),
      });
      const data = await res.json();
      if (res.ok && data.days) {
        setWorkoutPlan(data);
        setCompletedExercises({});
        setExpandedDay(0);
      } else {
        throw new Error(data.error || "Generation breakdown.");
      }
    } catch (e: any) {
      alert(`AI Server Busy: "${e.message}". Loading calibrated baseline split.`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleExercise = (dayIdx: number, exIdx: number, xpValue: number) => {
    const key = `${dayIdx}-${exIdx}`;
    const isNowCompleted = !completedExercises[key];
    
    setCompletedExercises(prev => ({
      ...prev,
      [key]: isNowCompleted
    }));

    if (isNowCompleted) {
      onEarnXP(xpValue);
    } else {
      onEarnXP(-xpValue);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
      
      {/* 1. Generator Inputs */}
      <div className="bg-[#121212] border border-white/10 p-6 rounded-none h-fit shadow-sm">
        <div className="border-b border-white/10 pb-4 mb-5">
          <h3 className="text-xl font-serif italic text-white flex items-center gap-2">
            <Zap className="w-4 h-4 text-indigo-400" />
            AI Split Planner
          </h3>
          <p className="text-[11px] text-white/40 font-mono uppercase tracking-wider mt-1">Configure personalized bio-splitting</p>
        </div>

        <div className="space-y-4 text-[11px] font-mono">
          {/* Goal selection */}
          <div>
            <label className="text-white/40 font-bold block mb-2 uppercase tracking-wider">Training Goal</label>
            <select
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full bg-zinc-900 border border-white/10 rounded-none px-3.5 py-3 text-white focus:border-indigo-400 focus:outline-none text-[11px] cursor-pointer font-sans"
            >
              <option>Muscle Building</option>
              <option>Fat Loss</option>
              <option>Endurance / Stamina</option>
              <option>Powerlifting & Strength</option>
              <option>Mobility & Posture</option>
            </select>
          </div>

          {/* Level selection */}
          <div>
            <label className="text-white/40 font-bold block mb-2 uppercase tracking-wider">Experience Level</label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full bg-zinc-900 border border-white/10 rounded-none px-3.5 py-3 text-white focus:border-indigo-400 focus:outline-none text-[11px] cursor-pointer font-sans"
            >
              <option>Beginner (0-6 months)</option>
              <option>Intermediate (1-3 years)</option>
              <option>Advanced (3+ years)</option>
            </select>
          </div>

          {/* Available Equipment */}
          <div>
            <label className="text-white/40 font-bold block mb-2 uppercase tracking-wider">Available Equipment</label>
            <select
              value={equipment}
              onChange={(e) => setEquipment(e.target.value)}
              className="w-full bg-zinc-900 border border-white/10 rounded-none px-3.5 py-3 text-white focus:border-indigo-400 focus:outline-none text-[11px] cursor-pointer font-sans"
            >
              <option>Full Gym</option>
              <option>Dumbbells Only</option>
              <option>Bodyweight / Home</option>
              <option>Kettlebell & Resistance Bands</option>
            </select>
          </div>

          {/* Frequency selection */}
          <div>
            <label className="text-white/40 font-bold block mb-2 uppercase tracking-wider">Training Frequency ({days} Days)</label>
            <div className="grid grid-cols-4 gap-1.5 font-sans font-bold">
              {[3, 4, 5, 6].map((dayNum) => (
                <button
                  key={dayNum}
                  onClick={() => setDays(dayNum)}
                  className={`py-2 rounded-none border text-[11px] transition-all cursor-pointer font-mono ${
                    days === dayNum
                      ? "bg-white text-black border-white font-bold"
                      : "bg-zinc-950/40 border-white/10 text-white/50 hover:text-white"
                  }`}
                >
                  {dayNum}D
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Generate Trigger */}
        <button
          onClick={generateWorkout}
          disabled={isLoading}
          className="w-full mt-6 bg-white text-black font-mono font-bold py-3.5 rounded-none transition-all hover:bg-zinc-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 text-[11px] uppercase tracking-[0.2em]"
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin text-black" />
              Calculating splits...
            </>
          ) : (
            <>
              <Dumbbell className="w-4 h-4 text-black" />
              Generate split
            </>
          )}
        </button>
      </div>

      {/* 2. Plan Visualizer Checklist */}
      <div className="xl:col-span-2 bg-[#121212] border border-white/10 p-6 rounded-none shadow-sm flex flex-col justify-between">
        {workoutPlan ? (
          <div>
            {/* Header Title */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-white/10 pb-4 mb-5 gap-3">
              <div>
                <span className="text-[9px] font-mono text-indigo-400 font-bold uppercase tracking-widest">Active Plan</span>
                <h4 className="text-xl font-serif italic text-white leading-tight mt-0.5">{workoutPlan.title}</h4>
                <p className="text-[11px] text-white/50 font-sans mt-1">{workoutPlan.overview}</p>
              </div>
              
              <div className="bg-zinc-900 px-3.5 py-1.5 rounded-none border border-white/10 text-right shrink-0">
                <span className="text-[8px] font-mono text-white/40 uppercase tracking-wider block">Completed</span>
                <span className="text-xs font-bold text-indigo-400 font-mono">
                  {Object.values(completedExercises).filter(Boolean).length} done
                </span>
              </div>
            </div>

            {/* Expandable Days List */}
            <div className="space-y-3">
              {workoutPlan.days.map((day, dIdx) => {
                const isExpanded = expandedDay === dIdx;
                return (
                  <div
                    key={dIdx}
                    className={`border rounded-none transition-all ${
                      isExpanded 
                        ? "bg-zinc-950/60 border-white/20" 
                        : "bg-[#121212] border-white/10 hover:bg-zinc-900/40"
                    }`}
                  >
                    {/* Expand Trigger */}
                    <div
                      onClick={() => setExpandedDay(isExpanded ? -1 : dIdx)}
                      className="p-4 flex items-center justify-between cursor-pointer select-none"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-none bg-zinc-900 border border-white/5 flex items-center justify-center text-indigo-400">
                          <Calendar className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <h5 className="text-xs font-semibold uppercase tracking-wider text-white font-sans">{day.dayName}</h5>
                          <span className="text-[10px] font-mono text-white/40">{day.focus}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-[8px] font-mono text-white/40 bg-zinc-900 border border-white/5 px-2 py-0.5 rounded-none uppercase tracking-wider">
                          {day.exercises.length} Ex
                        </span>
                        {isExpanded ? (
                          <ChevronDown className="w-3.5 h-3.5 text-white/40" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5 text-white/40" />
                        )}
                      </div>
                    </div>

                    {/* Expandable Exercises Table */}
                    {isExpanded && (
                      <div className="border-t border-white/10 p-4 space-y-3 text-xs">
                        <div className="grid grid-cols-12 text-[9px] font-mono text-white/40 uppercase font-bold pb-2 border-b border-white/10 tracking-wider">
                          <div className="col-span-6">Exercise Description</div>
                          <div className="col-span-2 text-center">Sets</div>
                          <div className="col-span-2 text-center">Reps</div>
                          <div className="col-span-2 text-right">Action</div>
                        </div>

                        {day.exercises.map((ex, exIdx) => {
                          const isDone = !!completedExercises[`${dIdx}-${exIdx}`];
                          return (
                            <div
                              key={exIdx}
                              className={`grid grid-cols-12 items-center py-2.5 px-1.5 rounded-none border transition-all ${
                                isDone 
                                  ? "bg-indigo-950/10 border-indigo-500/20 text-white/90" 
                                  : "bg-transparent border-transparent hover:bg-zinc-900/30"
                              }`}
                            >
                              <div className="col-span-6 pr-2">
                                <span className={`font-serif italic text-sm ${isDone ? "line-through text-white/30" : "text-white"}`}>
                                  {ex.name}
                                </span>
                                <p className="text-[10px] text-white/40 mt-1 font-mono leading-relaxed">{ex.coachingTip}</p>
                              </div>

                              <div className="col-span-2 text-center font-mono text-white/70">{ex.sets}</div>
                              <div className="col-span-2 text-center font-mono text-white/70">{ex.reps}</div>

                              <div className="col-span-2 text-right">
                                <button
                                  onClick={() => handleToggleExercise(dIdx, exIdx, 25)}
                                  className={`p-1.5 rounded-none transition-all cursor-pointer ${
                                    isDone 
                                      ? "text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30" 
                                      : "text-white/40 hover:text-white bg-zinc-900 border border-white/10"
                                  }`}
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Recovery section */}
            <div className="bg-zinc-950/40 border border-white/10 p-4 rounded-none mt-6 flex gap-3 text-xs leading-relaxed">
              <Award className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-mono text-white/40 uppercase font-bold tracking-wider text-[9px]">Coach Jax Recovery Protocols</span>
                <p className="text-white/80 font-sans mt-1">{workoutPlan.recoveryTips}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-white/40">
            <Dumbbell className="w-10 h-10 text-white/20 mb-3" />
            <p className="font-serif italic text-white text-lg">No active split generated yet.</p>
            <p className="text-[10px] font-mono uppercase tracking-wider mt-1">Configure options on the left to start planning.</p>
          </div>
        )}
      </div>

    </div>
  );
}

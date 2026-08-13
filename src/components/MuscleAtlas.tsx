import React, { useState, useMemo } from "react";
import { EXERCISES_DATABASE, getExercisesByMuscle } from "../data/exercises";
import { Exercise } from "../types";
import { Dumbbell, Info, Heart, Shield, Sparkles, Search, X } from "lucide-react";

interface MuscleAtlasProps {
  onSelectExercise: (exercise: Exercise) => void;
}

const MUSCLE_DETAILS: Record<
  string,
  {
    anatomy: string;
    function: string;
    stretching: string;
    recoveryTime: string;
  }
> = {
  Chest: {
    anatomy: "Pectoralis Major & Pectoralis Minor",
    function: "Adduction, flexion, and internal rotation of the humerus (arm). Crucial for pushing movements.",
    stretching: "Doorway Pec Stretch: Stand in a doorway, place elbows at 90 degrees on the frame, and step forward.",
    recoveryTime: "48 hours (moderate to high intensity)",
  },
  Quads: {
    anatomy: "Quadriceps Femoris (Rectus Femoris, Vastus Lateralis, Vastus Medialis, Vastus Intermedius)",
    function: "Knee extension and hip flexion. Primary driver of running, jumping, and squatting.",
    stretching: "Standing Quad Stretch: Pull heel to glute while standing upright, keeping knees together.",
    recoveryTime: "72 hours (heavy squat sessions)",
  },
  Lats: {
    anatomy: "Latissimus Dorsi & Teres Major",
    function: "Adduction, extension, and internal rotation of the shoulder joint. Key for pulling movements.",
    stretching: "Child's Pose or Hanging Lat Stretch: Hang relaxed from a bar or reach forward on the floor.",
    recoveryTime: "48 - 72 hours",
  },
  Shoulders: {
    anatomy: "Deltoid (Anterior, Lateral, Posterior head) & Rotator Cuff",
    function: "Shoulder abduction, flexion, and extension. Essential for arm lifting and overhead pressing.",
    stretching: "Cross-Body Shoulder Stretch: Pull one arm across your chest using the opposite forearm.",
    recoveryTime: "48 hours",
  },
  Biceps: {
    anatomy: "Biceps Brachii (Long & Short Head) & Brachialis",
    function: "Elbow flexion and forearm supination (turning palm up).",
    stretching: "Incline Arm Stretch: Extend arm backward, rotate thumb down, and press against a static surface.",
    recoveryTime: "24 - 48 hours",
  },
  Triceps: {
    anatomy: "Triceps Brachii (Long, Lateral, & Medial Head)",
    function: "Elbow extension. Responsible for 60% of upper arm size and locks out all push exercises.",
    stretching: "Overhead Tricep Stretch: Bring elbow overhead and gently pull with opposite hand.",
    recoveryTime: "24 - 48 hours",
  },
  Hamstrings: {
    anatomy: "Biceps Femoris, Semitendinosus, & Semimembranosus",
    function: "Knee flexion and hip extension. Vital for sprint speed, safety, and lifting postures.",
    stretching: "Seated Single-Leg Hamstring Stretch: Reach forward to toes with a flat back.",
    recoveryTime: "72 hours (high pull/deadlift loads)",
  },
  Abs: {
    anatomy: "Rectus Abdominis, Obliques, & Transversus Abdominis",
    function: "Spine flexion, rotation, and lateral flexion. Acts as the core stability engine.",
    stretching: "Cobra Stretch: Lie face down, press hips into floor, and lift chest with hands.",
    recoveryTime: "24 - 48 hours (can handle high frequency)",
  },
};

export default function MuscleAtlas({ onSelectExercise }: MuscleAtlasProps) {
  const [view, setView] = useState<"front" | "back">("front");
  const [selectedMuscle, setSelectedMuscle] = useState<string>("Chest");
  const [isExerciseHovered, setIsExerciseHovered] = useState<boolean>(false);
  const [hoveredExerciseMuscle, setHoveredExerciseMuscle] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const activeExercises = getExercisesByMuscle(selectedMuscle);

  const displayedExercises = useMemo(() => {
    if (!searchQuery.trim()) {
      return activeExercises;
    }
    const query = searchQuery.toLowerCase().trim();
    return EXERCISES_DATABASE.filter(
      (ex) =>
        ex.name.toLowerCase().includes(query) ||
        ex.targetMuscle.toLowerCase().includes(query) ||
        ex.secondaryMuscles?.some((m) => m.toLowerCase().includes(query)) ||
        ex.equipment.toLowerCase().includes(query)
    );
  }, [searchQuery, activeExercises]);

  const activeMuscleName = hoveredExerciseMuscle || selectedMuscle;
  const detail = MUSCLE_DETAILS[activeMuscleName] || MUSCLE_DETAILS[selectedMuscle] || {
    anatomy: "Anatomical group",
    function: "Locomotor functionality.",
    stretching: "General static hold for 30s.",
    recoveryTime: "48 hours",
  };

  const getMuscleProps = (muscleName: string, activeColor: string) => {
    const isSelected = selectedMuscle === muscleName || hoveredExerciseMuscle === muscleName;
    const isPulsing = isSelected && isExerciseHovered;
    
    let fill = isSelected ? activeColor : "#334155";
    if (isPulsing) {
      fill = activeColor === "#22d3ee" ? "#06b6d4" : "#10b981";
    }

    let className = "transition-all duration-300 ";
    if (isPulsing) {
      className += "animate-pulse drop-shadow-[0_0_12px_rgba(6,182,212,0.9)]";
    } else {
      className += activeColor === "#22d3ee" ? "group-hover:fill-cyan-400" : "group-hover:fill-emerald-400";
    }

    return { fill, className };
  };

  return (
    <div className="bg-[#121212] border border-white/10 p-6 rounded-none shadow-sm">
      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Left Side: Body Interactive Map */}
        <div className="flex-1 flex flex-col items-center">
          <div className="flex items-center justify-between w-full mb-6">
            <div>
              <h3 className="text-lg font-serif italic text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                Interactive Muscle Atlas
              </h3>
              <p className="text-[11px] text-white/40 font-mono uppercase tracking-wider mt-1">Select a muscle group to reveal bio-insights</p>
            </div>

            {/* View Toggle */}
            <div className="flex bg-zinc-900 p-1 border border-white/10 font-mono text-[10px] tracking-wider rounded-none">
              <button
                onClick={() => setView("front")}
                className={`px-3 py-1.5 rounded-none transition-all cursor-pointer ${
                  view === "front"
                    ? "bg-white text-black font-bold"
                    : "text-white/40 hover:text-white"
                }`}
              >
                FRONT
              </button>
              <button
                onClick={() => setView("back")}
                className={`px-3 py-1.5 rounded-none transition-all cursor-pointer ${
                  view === "back"
                    ? "bg-white text-black font-bold"
                    : "text-white/40 hover:text-white"
                }`}
              >
                BACK
              </button>
            </div>
          </div>

          {/* Interactive Geometric Body SVG */}
          <div className="relative w-full max-w-[320px] aspect-[4/5] bg-zinc-950 rounded-none border border-white/10 flex items-center justify-center p-4 overflow-hidden">
            {/* Ambient Background Scan Grid lines */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:16px_16px]"></div>
            
            <svg
              viewBox="0 0 200 250"
              className="w-full h-full relative z-10"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Head / Neck Scanner */}
              <circle cx="100" cy="30" r="14" fill="#1e293b" stroke="#334155" strokeWidth="1.5" />
              <circle cx="100" cy="30" r="8" fill="none" stroke="#475569" strokeWidth="1" strokeDasharray="2,2" />
              
              {/* Neck */}
              <rect x="96" y="44" width="8" height="10" fill="#334155" rx="1" />

              {view === "front" ? (
                <>
                  {/* FRONT VIEW MUSCLES */}
                  
                  {/* Shoulders (Deltoids) */}
                  <g
                    onClick={() => setSelectedMuscle("Shoulders")}
                    className="cursor-pointer group"
                  >
                    {/* Left Shoulder */}
                    <path
                      d="M 72 54 C 65 54, 60 62, 58 72 L 66 84 C 68 76, 72 68, 76 60 Z"
                      {...getMuscleProps("Shoulders", "#22d3ee")}
                      stroke="#0f172a"
                      strokeWidth="1.5"
                    />
                    {/* Right Shoulder */}
                    <path
                      d="M 128 54 C 135 54, 140 62, 142 72 L 134 84 C 132 76, 128 68, 124 60 Z"
                      {...getMuscleProps("Shoulders", "#22d3ee")}
                      stroke="#0f172a"
                      strokeWidth="1.5"
                    />
                    <title>Shoulders (Deltoids)</title>
                  </g>

                  {/* Chest (Pectorals) */}
                  <g
                    onClick={() => setSelectedMuscle("Chest")}
                    className="cursor-pointer group"
                  >
                    {/* Left Chest */}
                    <path
                      d="M 100 60 L 76 60 L 68 84 L 100 90 Z"
                      {...getMuscleProps("Chest", "#10b981")}
                      stroke="#0f172a"
                      strokeWidth="1.5"
                    />
                    {/* Right Chest */}
                    <path
                      d="M 100 60 L 124 60 L 132 84 L 100 90 Z"
                      {...getMuscleProps("Chest", "#10b981")}
                      stroke="#0f172a"
                      strokeWidth="1.5"
                    />
                    <title>Chest (Pectorals)</title>
                  </g>

                  {/* Biceps */}
                  <g
                    onClick={() => setSelectedMuscle("Biceps")}
                    className="cursor-pointer group"
                  >
                    {/* Left Bicep */}
                    <path
                      d="M 58 72 L 50 100 L 58 116 L 64 84 Z"
                      {...getMuscleProps("Biceps", "#22d3ee")}
                      stroke="#0f172a"
                      strokeWidth="1.5"
                    />
                    {/* Right Bicep */}
                    <path
                      d="M 142 72 L 150 100 L 142 116 L 136 84 Z"
                      {...getMuscleProps("Biceps", "#22d3ee")}
                      stroke="#0f172a"
                      strokeWidth="1.5"
                    />
                    <title>Biceps</title>
                  </g>

                  {/* Abs / Core */}
                  <g
                    onClick={() => setSelectedMuscle("Abs")}
                    className="cursor-pointer group"
                  >
                    <rect
                      x="78"
                      y="92"
                      width="44"
                      height="50"
                      rx="4"
                      {...getMuscleProps("Abs", "#10b981")}
                      stroke="#0f172a"
                      strokeWidth="1.5"
                    />
                    {/* High-tech abdominal grid lines */}
                    <line x1="100" y1="92" x2="100" y2="142" stroke="#020617" strokeWidth="1" />
                    <line x1="78" y1="108" x2="122" y2="108" stroke="#020617" strokeWidth="1" />
                    <line x1="78" y1="125" x2="122" y2="125" stroke="#020617" strokeWidth="1" />
                    <title>Abs / Abdominals</title>
                  </g>

                  {/* Quads (Thighs) */}
                  <g
                    onClick={() => setSelectedMuscle("Quads")}
                    className="cursor-pointer group"
                  >
                    {/* Left Quad */}
                    <path
                      d="M 76 146 L 98 146 L 94 200 L 76 195 Z"
                      {...getMuscleProps("Quads", "#22d3ee")}
                      stroke="#0f172a"
                      strokeWidth="1.5"
                    />
                    {/* Right Quad */}
                    <path
                      d="M 124 146 L 102 146 L 106 200 L 124 195 Z"
                      {...getMuscleProps("Quads", "#22d3ee")}
                      stroke="#0f172a"
                      strokeWidth="1.5"
                    />
                    <title>Quadriceps (Quads)</title>
                  </g>
                </>
              ) : (
                <>
                  {/* BACK VIEW MUSCLES */}
                  
                  {/* Traps (Upper Back / Neck region) */}
                  <g
                    onClick={() => setSelectedMuscle("Shoulders")}
                    className="cursor-pointer group"
                  >
                    <path
                      d="M 84 54 L 100 48 L 116 54 L 126 62 L 100 70 L 74 62 Z"
                      {...getMuscleProps("Shoulders", "#22d3ee")}
                      stroke="#0f172a"
                      strokeWidth="1.5"
                    />
                    <title>Traps / Upper Back</title>
                  </g>

                  {/* Lats (Middle/Side Back) */}
                  <g
                    onClick={() => setSelectedMuscle("Lats")}
                    className="cursor-pointer group"
                  >
                    {/* Left Lat */}
                    <path
                      d="M 100 70 L 72 62 L 68 96 L 98 120 Z"
                      {...getMuscleProps("Lats", "#10b981")}
                      stroke="#0f172a"
                      strokeWidth="1.5"
                    />
                    {/* Right Lat */}
                    <path
                      d="M 100 70 L 128 62 L 132 96 L 102 120 Z"
                      {...getMuscleProps("Lats", "#10b981")}
                      stroke="#0f172a"
                      strokeWidth="1.5"
                    />
                    <title>Latissimus Dorsi (Lats)</title>
                  </g>

                  {/* Triceps (Back of Arms) */}
                  <g
                    onClick={() => setSelectedMuscle("Triceps")}
                    className="cursor-pointer group"
                  >
                    {/* Left Tricep */}
                    <path
                      d="M 68 62 L 58 72 L 50 100 L 62 84 Z"
                      {...getMuscleProps("Triceps", "#22d3ee")}
                      stroke="#0f172a"
                      strokeWidth="1.5"
                    />
                    {/* Right Tricep */}
                    <path
                      d="M 132 62 L 142 72 L 150 100 L 138 84 Z"
                      {...getMuscleProps("Triceps", "#22d3ee")}
                      stroke="#0f172a"
                      strokeWidth="1.5"
                    />
                    <title>Triceps</title>
                  </g>

                  {/* Hamstrings (Back Thighs) */}
                  <g
                    onClick={() => setSelectedMuscle("Hamstrings")}
                    className="cursor-pointer group"
                  >
                    {/* Left Hamstring */}
                    <path
                      d="M 76 146 L 98 146 L 95 198 L 76 190 Z"
                      {...getMuscleProps("Hamstrings", "#10b981")}
                      stroke="#0f172a"
                      strokeWidth="1.5"
                    />
                    {/* Right Hamstring */}
                    <path
                      d="M 124 146 L 102 146 L 105 198 L 124 190 Z"
                      {...getMuscleProps("Hamstrings", "#10b981")}
                      stroke="#0f172a"
                      strokeWidth="1.5"
                    />
                    <title>Hamstrings</title>
                  </g>
                </>
              )}

              {/* Lower Legs (Calves - Shared visual helper) */}
              <g
                onClick={() => setSelectedMuscle(view === "front" ? "Quads" : "Hamstrings")}
                className="cursor-pointer opacity-70 hover:opacity-100 transition-all"
              >
                {/* Left Calf */}
                <path d="M 76 198 L 94 200 L 90 240 L 80 240 Z" fill="#1e293b" stroke="#334155" strokeWidth="1" />
                {/* Right Calf */}
                <path d="M 124 198 L 106 200 L 110 240 L 120 240 Z" fill="#1e293b" stroke="#334155" strokeWidth="1" />
              </g>

              {/* Floor Base */}
              <ellipse cx="100" cy="244" rx="50" ry="4" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1" strokeDasharray="3,3" />
            </svg>

            {/* Scanning Laser HUD effect */}
            <div className="absolute left-0 w-full h-[1.5px] bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent top-1/2 -translate-y-1/2 pointer-events-none animate-[bounce_5s_infinite_ease-in-out] shadow-[0_0_8px_rgba(99,102,241,0.5)]"></div>
          </div>
        </div>

        {/* Right Side: Bio-Data and Recommended Exercises */}
        <div className="flex-1 flex flex-col justify-between">
          <div>
            {/* Header */}
            <div className="flex items-start gap-3 border-b border-white/10 pb-4 mb-4">
              <div className="p-2.5 bg-zinc-900 rounded-none border border-white/10 text-white">
                <Info className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[9px] font-mono text-white/40 tracking-widest uppercase">Active Diagnostic</span>
                <h4 className="text-2xl font-serif italic text-white leading-tight mt-0.5">{selectedMuscle}</h4>
              </div>
            </div>

            {/* Anatomy Cards */}
            <div className="space-y-4 text-sm">
              <div className={`transition-all duration-300 bg-zinc-950/40 p-3.5 rounded-none border flex gap-3 ${isExerciseHovered ? "border-cyan-500/50 bg-cyan-950/10 shadow-[0_0_15px_rgba(6,182,212,0.15)] animate-pulse" : "border-white/5"}`}>
                <Heart className={`w-4 h-4 shrink-0 mt-0.5 transition-all duration-300 ${isExerciseHovered ? "text-cyan-400" : "text-white/50"}`} />
                <div>
                  <h5 className="font-mono text-[9px] text-white/40 uppercase font-bold tracking-widest">Primary Anatomy</h5>
                  <p className="text-white/70 font-sans mt-1 leading-relaxed text-xs">{detail.anatomy}</p>
                </div>
              </div>

              <div className={`transition-all duration-300 bg-zinc-950/40 p-3.5 rounded-none border flex gap-3 ${isExerciseHovered ? "border-emerald-500/50 bg-emerald-950/10 shadow-[0_0_15px_rgba(16,185,129,0.15)] animate-pulse" : "border-white/5"}`}>
                <Shield className={`w-4 h-4 shrink-0 mt-0.5 transition-all duration-300 ${isExerciseHovered ? "text-emerald-400" : "text-white/50"}`} />
                <div>
                  <h5 className="font-mono text-[9px] text-white/40 uppercase font-bold tracking-widest">Biomechanical Function</h5>
                  <p className="text-white/70 font-sans mt-1 leading-relaxed text-xs">{detail.function}</p>
                </div>
              </div>

              <div className={`transition-all duration-300 bg-zinc-950/40 p-3.5 rounded-none border flex gap-3 ${isExerciseHovered ? "border-indigo-500/50 bg-indigo-950/10 shadow-[0_0_15px_rgba(99,102,241,0.15)] animate-pulse" : "border-white/5"}`}>
                <Heart className={`w-4 h-4 shrink-0 mt-0.5 transition-all duration-300 ${isExerciseHovered ? "text-indigo-400" : "text-indigo-400/70"}`} />
                <div>
                  <h5 className="font-mono text-[9px] text-white/40 uppercase font-bold tracking-widest">Active Stretching Guidance</h5>
                  <p className="text-white/70 font-sans mt-1 leading-relaxed text-xs">{detail.stretching}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom section: Suggested Workouts & Exercise Search */}
          <div className="mt-6 pt-5 border-t border-white/10">
            <div className="flex items-center justify-between gap-1 mb-2">
              <h5 className="text-[10px] font-mono text-white/40 uppercase font-bold tracking-widest flex items-center gap-2">
                <Dumbbell className="w-3.5 h-3.5 text-white/60" />
                Target Workouts ({displayedExercises.length})
              </h5>
              {searchQuery.trim() !== "" && (
                <span className="text-[9px] font-mono text-indigo-400 bg-indigo-950/60 border border-indigo-500/30 px-2 py-0.5 rounded-none">
                  Filtered by "{searchQuery.trim()}"
                </span>
              )}
            </div>

            {/* Search Input Field */}
            <div className="relative mb-3">
              <Search className="w-3.5 h-3.5 text-white/40 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search exercises by name or muscle (e.g. Bench, Quads, Abs)..."
                className="w-full bg-zinc-950 border border-white/10 focus:border-white/40 text-white text-xs pl-8 pr-8 py-2 font-sans placeholder:text-white/30 focus:outline-none transition-all rounded-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white cursor-pointer p-0.5"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[160px] overflow-y-auto pr-1">
              {displayedExercises.length > 0 ? (
                displayedExercises.map((ex) => (
                  <button
                    key={ex.id}
                    onClick={() => {
                      if (ex.targetMuscle && MUSCLE_DETAILS[ex.targetMuscle]) {
                        setSelectedMuscle(ex.targetMuscle);
                      }
                      onSelectExercise(ex);
                    }}
                    onMouseEnter={() => {
                      setIsExerciseHovered(true);
                      setHoveredExerciseMuscle(ex.targetMuscle);
                    }}
                    onMouseLeave={() => {
                      setIsExerciseHovered(false);
                      setHoveredExerciseMuscle(null);
                    }}
                    className="flex items-center justify-between p-2.5 bg-zinc-900 border border-white/10 hover:border-white hover:bg-zinc-850 rounded-none text-left text-xs transition-all duration-200 group text-white/80 hover:text-white cursor-pointer"
                  >
                    <div className="min-w-0 pr-2">
                      <span className="font-bold font-sans truncate block">{ex.name}</span>
                      <span className="text-[9px] font-mono text-white/40 block truncate mt-0.5">
                        {ex.targetMuscle} • {ex.equipment}
                      </span>
                    </div>
                    <span className="text-[9px] font-mono px-2 py-0.5 rounded-none bg-zinc-950 border border-white/5 group-hover:border-white/10 group-hover:text-indigo-400 uppercase tracking-widest shrink-0">
                      {ex.difficulty}
                    </span>
                  </button>
                ))
              ) : (
                <div className="col-span-2 py-6 text-center text-white/40 font-mono text-xs bg-zinc-950/50 border border-white/5">
                  No exercises found matching "{searchQuery}"
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

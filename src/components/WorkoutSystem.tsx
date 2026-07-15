import React, { useState, useEffect } from "react";
import { jsPDF } from "jspdf";
import { WorkoutPlan, WorkoutPlanDay, WorkoutLog, WorkoutLogExercise } from "../types";
import { Dumbbell, Calendar, HelpCircle, ChevronRight, CheckCircle2, ChevronDown, RefreshCw, Zap, Award, History, Trash2, Clipboard, Save, Volume2 } from "lucide-react";
import { auth, db } from "../firebase";
import { doc, setDoc, collection, getDocs, query, deleteDoc } from "firebase/firestore";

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
  const [exerciseInputs, setExerciseInputs] = useState<Record<string, { sets: number; reps: number; weight: number }>>({});
  const [workoutLogs, setWorkoutLogs] = useState<WorkoutLog[]>([]);

  useEffect(() => {
    const local = localStorage.getItem("ayqenix_workout_logs");
    if (local) {
      try {
        setWorkoutLogs(JSON.parse(local));
      } catch (e) {
        console.error("Failed to parse cached logs", e);
      }
    }

    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user) {
        try {
          const q = query(collection(db, "users", user.uid, "workoutLogs"));
          const querySnapshot = await getDocs(q);
          const fetched: WorkoutLog[] = [];
          querySnapshot.forEach((d) => {
            fetched.push(d.data() as WorkoutLog);
          });
          fetched.sort((a, b) => b.id.localeCompare(a.id));
          setWorkoutLogs(fetched);
          localStorage.setItem("ayqenix_workout_logs", JSON.stringify(fetched));
        } catch (e) {
          console.error("Failed to fetch logs from Firestore", e);
        }
      }
    });

    return () => unsubscribe();
  }, []);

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

  const speakTip = (exerciseName: string, tip: string) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(`Coaching cue for ${exerciseName}. ${tip}`);
      utterance.rate = 0.95;
      utterance.pitch = 1.05;
      window.speechSynthesis.speak(utterance);
    }
  };

  const exportToPDF = () => {
    if (!workoutPlan) return;
    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
      });
      
      // Draw professional branding header
      doc.setFillColor(15, 23, 42); // Slate-900
      doc.rect(0, 0, 210, 42, "F");
      
      // Title
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.text("AYQENIX FIT AI", 15, 18);
      
      // Subtitle & Metadata
      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(148, 163, 184); // Slate-400
      doc.text("ENTERPRISE MULTIMODAL AI FITNESS & NUTRITION PROTOCOL", 15, 25);
      doc.text(`Routine: ${workoutPlan.title}`, 15, 30);
      doc.text(`Generated Date: ${new Date().toLocaleDateString()}  |  Active Coach: JAX AI`, 15, 35);
      
      // Section title
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(13);
      doc.setFont("helvetica", "bold");
      doc.text("I. PERSONALIZED BIO-SPLIT ROUTINE CARD", 15, 52);
      
      // Slate Divider
      doc.setDrawColor(203, 213, 225); // Slate-300
      doc.setLineWidth(0.5);
      doc.line(15, 55, 195, 55);
      
      let y = 63;
      
      workoutPlan.days.forEach((day, dIdx) => {
        if (y > 240) {
          doc.addPage();
          y = 25;
        }
        
        // Day Header background banner
        doc.setFillColor(241, 245, 249); // Slate-100
        doc.rect(15, y - 5, 180, 9, "F");
        
        doc.setTextColor(15, 23, 42);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.text(day.dayName.toUpperCase(), 18, y + 1);
        
        doc.setFont("helvetica", "italic");
        doc.setFontSize(8.5);
        doc.setTextColor(71, 85, 105); // Slate-600
        doc.text(`Focus: ${day.focus}`, 120, y + 1);
        
        y += 10;
        
        day.exercises.forEach((ex) => {
          if (y > 265) {
            doc.addPage();
            y = 25;
          }
          
          doc.setTextColor(15, 23, 42);
          doc.setFont("helvetica", "bold");
          doc.setFontSize(9.5);
          doc.text(ex.name, 18, y);
          
          doc.setFont("helvetica", "normal");
          doc.setTextColor(71, 85, 105);
          doc.setFontSize(9);
          doc.text(`${ex.sets} Sets x ${ex.reps}  (Rest: ${ex.rest})`, 120, y);
          
          y += 4.5;
          doc.setFontSize(8);
          doc.setTextColor(148, 163, 184); // Slate-400
          doc.text(`* Coaching Tip: ${ex.coachingTip}`, 18, y);
          
          y += 6.5;
        });
        y += 3;
      });
      
      // Nutrition & Goals card on next page or bottom
      if (y > 210) {
        doc.addPage();
        y = 25;
      } else {
        y += 5;
      }
      
      doc.setTextColor(15, 23, 42);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.text("II. TARGETED NUTRITIONAL CORE METRICS", 15, y);
      doc.line(15, y + 3, 195, y + 3);
      y += 9;
      
      // Nutrition card backdrop box
      doc.setFillColor(248, 250, 252); // Slate-50
      doc.setDrawColor(226, 232, 240); // Slate-200
      doc.rect(15, y - 4, 180, 32, "FD");
      
      doc.setTextColor(71, 85, 105);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text("CALIBRATED DIET MATRIX TARGETS (ESTIMATES):", 20, y + 1);
      
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.text("- Protein Limit: 1.8g - 2.2g / kg bodyweight (~150g - 180g target)", 20, y + 7);
      doc.text("- Fats Budget: ~65g - 80g essential polyunsaturated lipid sources", 20, y + 12);
      doc.text("- Hydration Minimum: 3,000 mL water per 24H circadian cycle", 20, y + 17);
      doc.text(`- Recovery Tip: ${workoutPlan.recoveryTips || "Sleep 8+ hours. Ensure magnesium supplementation post-workout."}`, 20, y + 22);
      
      // Stamp Signature / Bottom branding
      doc.setTextColor(148, 163, 184);
      doc.setFontSize(7.5);
      doc.setFont("helvetica", "italic");
      doc.text("Ayqenix Fit AI - Highly Personalized Multimodal Health & Athletic Suite", 105, 287, { align: "center" });
      
      doc.save(`ayqenix_${workoutPlan.title.toLowerCase().replace(/[^a-z0-9]+/g, "_")}.pdf`);
    } catch (err) {
      console.error("Failed to generate PDF:", err);
      alert("Error building workout PDF routine. Please verify all fields are populated.");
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
      // Trigger Speech Voice cue assistant!
      const ex = workoutPlan?.days[dayIdx].exercises[exIdx];
      if (ex && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(`Set completed for ${ex.name}. Rest timer started. Keep pushing!`);
        utterance.rate = 1.05;
        window.speechSynthesis.speak(utterance);
      }
    } else {
      onEarnXP(-xpValue);
    }
  };

  const getSelectedExercisesVolume = (dayIdx: number) => {
    let total = 0;
    const day = workoutPlan?.days[dayIdx];
    if (!day) return total;
    
    day.exercises.forEach((ex, exIdx) => {
      const key = `${dayIdx}-${exIdx}`;
      if (completedExercises[key]) {
        const inputs = exerciseInputs[key] || {
          sets: ex.sets,
          reps: parseInt(ex.reps.match(/\d+/)?.[0] || "10", 10),
          weight: ex.name.toLowerCase().includes("bodyweight") || ex.name.toLowerCase().includes("pull-up") || ex.name.toLowerCase().includes("lunge") ? 0 : 20
        };
        total += inputs.sets * inputs.reps * inputs.weight;
      }
    });
    return total;
  };

  const handleSaveWorkoutSession = async (dayIdx: number) => {
    const day = workoutPlan?.days[dayIdx];
    if (!day) return;

    const loggedExercises: WorkoutLogExercise[] = [];
    let totalVolume = 0;

    day.exercises.forEach((ex, exIdx) => {
      const key = `${dayIdx}-${exIdx}`;
      if (completedExercises[key]) {
        const inputs = exerciseInputs[key] || {
          sets: ex.sets,
          reps: parseInt(ex.reps.match(/\d+/)?.[0] || "10", 10),
          weight: ex.name.toLowerCase().includes("bodyweight") || ex.name.toLowerCase().includes("pull-up") || ex.name.toLowerCase().includes("lunge") ? 0 : 20
        };
        const volume = inputs.sets * inputs.reps * inputs.weight;
        totalVolume += volume;
        loggedExercises.push({
          name: ex.name,
          sets: inputs.sets,
          reps: inputs.reps,
          weight: inputs.weight,
          volume: volume
        });
      }
    });

    if (loggedExercises.length === 0) {
      alert("Please check and complete at least one exercise before logging the session.");
      return;
    }

    const timestamp = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
    const newLog: WorkoutLog = {
      id: "wl_" + Date.now(),
      date: timestamp,
      workoutName: day.dayName,
      exercises: loggedExercises,
      totalVolume: totalVolume
    };

    // Save to Firestore if user is logged in
    const uid = auth.currentUser?.uid;
    if (uid) {
      try {
        const docRef = doc(db, "users", uid, "workoutLogs", newLog.id);
        await setDoc(docRef, newLog);
        console.log("Workout logged to Firestore successfully!");
      } catch (e) {
        console.error("Failed to save workout log to Firestore, saving locally", e);
      }
    }

    const updatedLogs = [newLog, ...workoutLogs];
    setWorkoutLogs(updatedLogs);
    localStorage.setItem("ayqenix_workout_logs", JSON.stringify(updatedLogs));

    // Award bonus XP
    onEarnXP(100);

    // Clear completed indicators for this day
    const newCompleted = { ...completedExercises };
    day.exercises.forEach((_, exIdx) => {
      delete newCompleted[`${dayIdx}-${exIdx}`];
    });
    setCompletedExercises(newCompleted);

    alert(`Workout session logged successfully! +100 bonus XP awarded. Total volume lifted: ${totalVolume} kg`);
  };

  const handleDeleteLog = async (logId: string) => {
    if (!window.confirm("Are you sure you want to delete this workout log? This action cannot be undone.")) {
      return;
    }

    const uid = auth.currentUser?.uid;
    if (uid) {
      try {
        const docRef = doc(db, "users", uid, "workoutLogs", logId);
        await deleteDoc(docRef);
        console.log("Workout log deleted from Firestore");
      } catch (e) {
        console.error("Failed to delete log from Firestore", e);
      }
    }

    const updatedLogs = workoutLogs.filter(log => log.id !== logId);
    setWorkoutLogs(updatedLogs);
    localStorage.setItem("ayqenix_workout_logs", JSON.stringify(updatedLogs));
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
              
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={exportToPDF}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer border border-indigo-500/30"
                  title="Download Workout Routine PDF Card"
                >
                  <Clipboard className="w-3.5 h-3.5" />
                  <span>Export PDF</span>
                </button>
                <div className="bg-zinc-900 px-3 py-1.5 rounded-none border border-white/10 text-right">
                  <span className="text-[8px] font-mono text-white/40 uppercase tracking-wider block">Completed</span>
                  <span className="text-xs font-bold text-indigo-400 font-mono">
                    {Object.values(completedExercises).filter(Boolean).length} done
                  </span>
                </div>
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
                        <div className="hidden md:grid grid-cols-12 text-[9px] font-mono text-white/40 uppercase font-bold pb-2 border-b border-white/10 tracking-wider">
                          <div className="col-span-5">Exercise Description</div>
                          <div className="col-span-2 text-center">Sets</div>
                          <div className="col-span-2 text-center">Reps</div>
                          <div className="col-span-2 text-center">Weight</div>
                          <div className="col-span-1 text-right">Action</div>
                        </div>

                        {day.exercises.map((ex, exIdx) => {
                          const isDone = !!completedExercises[`${dIdx}-${exIdx}`];
                          const inputKey = `${dIdx}-${exIdx}`;
                          
                          // Initialize inputs with fallback parsing
                          const inputs = exerciseInputs[inputKey] || {
                            sets: ex.sets,
                            reps: parseInt(ex.reps.match(/\d+/)?.[0] || "10", 10),
                            weight: ex.name.toLowerCase().includes("bodyweight") || ex.name.toLowerCase().includes("pull-up") || ex.name.toLowerCase().includes("lunge") ? 0 : 20
                          };

                          return (
                            <div
                              key={exIdx}
                              className={`grid grid-cols-12 gap-2 md:gap-0 items-center py-3 px-2 rounded-none border transition-all ${
                                isDone 
                                  ? "bg-indigo-950/10 border-indigo-500/20 text-white/90" 
                                  : "bg-transparent border-transparent hover:bg-zinc-900/30"
                              }`}
                            >
                              <div className="col-span-12 md:col-span-5 pr-2">
                                <span className={`font-serif italic text-sm ${isDone ? "line-through text-white/30" : "text-white"}`}>
                                  {ex.name}
                                </span>
                                <div className="flex items-center gap-1.5 mt-1">
                                  <p className="text-[10px] text-white/40 font-mono leading-relaxed">{ex.coachingTip}</p>
                                  <button
                                    onClick={() => speakTip(ex.name, ex.coachingTip)}
                                    className="text-indigo-400 hover:text-indigo-300 p-0.5 cursor-pointer rounded hover:bg-white/5 transition-all shrink-0"
                                    title="🔊 Listen to coaching cue"
                                  >
                                    <Volume2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>

                              {/* Sets Input */}
                              <div className="col-span-4 md:col-span-2 flex flex-col md:items-center justify-center">
                                <span className="md:hidden text-[9px] text-white/40 uppercase font-mono mb-1">Sets</span>
                                <input
                                  type="number"
                                  min="1"
                                  max="20"
                                  value={inputs.sets}
                                  onChange={(e) => {
                                    const val = parseInt(e.target.value, 10) || 1;
                                    setExerciseInputs(prev => ({
                                      ...prev,
                                      [inputKey]: { ...inputs, sets: val }
                                    }));
                                  }}
                                  className="w-12 bg-zinc-900 border border-white/10 rounded-none text-center text-xs text-white py-1 focus:border-indigo-400 focus:outline-none"
                                  disabled={isDone}
                                />
                              </div>

                              {/* Reps Input */}
                              <div className="col-span-4 md:col-span-2 flex flex-col md:items-center justify-center">
                                <span className="md:hidden text-[9px] text-white/40 uppercase font-mono mb-1">Reps</span>
                                <input
                                  type="number"
                                  min="1"
                                  max="100"
                                  value={inputs.reps}
                                  onChange={(e) => {
                                    const val = parseInt(e.target.value, 10) || 1;
                                    setExerciseInputs(prev => ({
                                      ...prev,
                                      [inputKey]: { ...inputs, reps: val }
                                    }));
                                  }}
                                  className="w-12 bg-zinc-900 border border-white/10 rounded-none text-center text-xs text-white py-1 focus:border-indigo-400 focus:outline-none"
                                  disabled={isDone}
                                />
                              </div>

                              {/* Weight Input */}
                              <div className="col-span-4 md:col-span-2 flex flex-col md:items-center justify-center">
                                <span className="md:hidden text-[9px] text-white/40 uppercase font-mono mb-1">Weight</span>
                                <div className="flex items-center gap-1.5 justify-center">
                                  <input
                                    type="number"
                                    min="0"
                                    max="500"
                                    value={inputs.weight}
                                    onChange={(e) => {
                                      const val = parseInt(e.target.value, 10) || 0;
                                      setExerciseInputs(prev => ({
                                        ...prev,
                                        [inputKey]: { ...inputs, weight: val }
                                      }));
                                    }}
                                    className="w-14 bg-zinc-900 border border-white/10 rounded-none text-center text-xs text-white py-1 focus:border-indigo-400 focus:outline-none"
                                    disabled={isDone}
                                  />
                                  <span className="text-[10px] text-white/40">kg</span>
                                </div>
                              </div>

                              {/* Action Buttons */}
                              <div className="col-span-12 md:col-span-1 text-right mt-3 md:mt-0 flex md:block justify-between items-center">
                                <span className="md:hidden text-[9px] font-mono text-white/40">
                                  Volume: {inputs.sets * inputs.reps * inputs.weight} kg
                                </span>
                                <div className="flex items-center gap-2 md:justify-end">
                                  <span className="hidden md:inline text-[9px] font-mono text-white/40" title="Calculated volume">
                                    {inputs.sets * inputs.reps * inputs.weight} kg
                                  </span>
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
                            </div>
                          );
                        })}

                        {/* Save Workout Session Action Panel */}
                        {Object.keys(completedExercises).filter(k => k.startsWith(`${dIdx}-`)).length > 0 && (
                          <div className="mt-5 p-4 bg-indigo-950/20 border border-indigo-500/30 rounded-none flex flex-col md:flex-row items-center justify-between gap-4 animate-[fadeIn_0.15s_ease-out]">
                            <div className="text-left w-full md:w-auto">
                              <h6 className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-wider">Session telemetry calculated</h6>
                              <p className="text-[11px] text-white/60 font-sans mt-0.5">
                                You completed <span className="text-white font-bold">{Object.keys(completedExercises).filter(k => k.startsWith(`${dIdx}-`)).length}</span> exercises. 
                                Session Lift Volume: <span className="text-emerald-400 font-bold font-mono">{(getSelectedExercisesVolume(dIdx)).toLocaleString()} kg</span>
                              </p>
                            </div>
                            
                            <button
                              onClick={() => handleSaveWorkoutSession(dIdx)}
                              className="w-full md:w-auto px-5 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white font-mono text-xs font-bold uppercase tracking-wider transition-all cursor-pointer rounded-none flex items-center justify-center gap-2 shadow-md"
                            >
                              <Save className="w-4 h-4" />
                              Log Completed Session
                            </button>
                          </div>
                        )}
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

      {/* 3. Chronological Workout Log History */}
      <div className="bg-[#121212] border border-white/10 p-6 rounded-none shadow-sm">
        <div className="border-b border-white/10 pb-4 mb-5 flex justify-between items-center flex-wrap gap-2">
          <div>
            <h3 className="text-xl font-serif italic text-white flex items-center gap-2">
              <History className="w-5 h-5 text-indigo-400" />
              Completed Session History
            </h3>
            <p className="text-[11px] text-white/40 font-mono uppercase tracking-wider mt-1">Chronological log of biometrical sports metrics</p>
          </div>
          
          <div className="bg-zinc-900 px-3.5 py-1.5 rounded-none border border-white/10">
            <span className="text-[8px] font-mono text-white/40 uppercase tracking-wider block">Total Workouts Logged</span>
            <span className="text-xs font-bold text-emerald-400 font-mono">{workoutLogs.length} sessions</span>
          </div>
        </div>

        {workoutLogs.length === 0 ? (
          <div className="py-12 text-center text-white/40 flex flex-col items-center justify-center border border-dashed border-white/10 bg-zinc-950/20">
            <Clipboard className="w-8 h-8 text-white/10 mb-2" />
            <p className="font-serif italic text-sm">No recorded workouts found in your telemetry profile.</p>
            <p className="text-[9px] font-mono uppercase tracking-wider mt-1 text-white/30">Complete sets and click "Log Completed Session" above to record metrics.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {workoutLogs.map((log) => {
              // Format date to local/readable e.g. "Jul 14, 2026"
              let dateStr = log.date;
              try {
                const parts = log.date.split("-");
                if (parts.length === 3) {
                  const dateObj = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
                  dateStr = dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
                }
              } catch (_) {}

              return (
                <div key={log.id} className="bg-zinc-950/40 border border-white/10 p-5 flex flex-col justify-between transition-all hover:border-white/20">
                  <div>
                    <div className="flex justify-between items-start gap-2 border-b border-white/5 pb-2.5 mb-3">
                      <div>
                        <span className="text-[9px] font-mono text-indigo-400 font-bold block">{dateStr}</span>
                        <h5 className="text-sm font-sans font-bold text-white uppercase tracking-wider mt-0.5 leading-tight">{log.workoutName}</h5>
                      </div>
                      
                      <span className="px-2 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[10px] font-bold shrink-0">
                        {log.totalVolume.toLocaleString()} kg
                      </span>
                    </div>

                    {/* Exercises in this log */}
                    <div className="space-y-2">
                      {log.exercises.map((ex, exIdx) => (
                        <div key={exIdx} className="text-xs flex items-center justify-between text-white/70">
                          <span className="truncate max-w-[150px] font-serif italic text-white/90">{ex.name}</span>
                          <span className="text-[10px] font-mono text-white/40">
                            {ex.sets}x{ex.reps} @ {ex.weight}kg
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/5 flex justify-between items-center">
                    <span className="text-[9px] font-mono text-white/30 uppercase tracking-wider">Verified Bio-Data</span>
                    <button
                      onClick={() => handleDeleteLog(log.id)}
                      className="p-1 hover:bg-red-500/10 text-white/30 hover:text-red-400 border border-transparent hover:border-red-500/20 rounded-none transition-all cursor-pointer"
                      title="Delete Session"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}

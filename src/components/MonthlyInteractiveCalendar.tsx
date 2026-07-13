import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CalendarEvent } from "../types";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Check,
  CheckCircle,
  Dumbbell,
  Zap,
  Coffee,
  Clock,
  Sparkles,
  X,
  Flame,
  CheckSquare,
  Activity,
  Heart,
  Smile,
  Info
} from "lucide-react";

interface MonthlyInteractiveCalendarProps {
  onAddXP?: (amount: number) => void;
}

export default function MonthlyInteractiveCalendar({ onAddXP }: MonthlyInteractiveCalendarProps) {
  // Current date context is July 2026
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(6); // 6 is July (0-indexed)

  // Seed initial events centering around June & July 2026
  const [events, setEvents] = useState<CalendarEvent[]>([
    {
      id: "ev-1",
      date: "2026-07-01",
      type: "completed",
      title: "Upper Body Power Push",
      focus: "Chest, Shoulders & Triceps",
      duration: 55,
      calories: 420,
      exercises: ["Barbell Bench Press (4x8)", "Overhead Dumbbell Press (3x10)", "Tricep Dips (3x12)", "Lateral Cable Raises (3x15)"],
      notes: "Felt incredibly strong today. Bench press PR at 85kg!"
    },
    {
      id: "ev-2",
      date: "2026-07-02",
      type: "completed",
      title: "Lower Body Hypertrophy",
      focus: "Quads & Hamstrings",
      duration: 60,
      calories: 480,
      exercises: ["Back Squats (4x6)", "Romanian Deadlifts (4x10)", "Leg Press (3x12)", "Calf Raises (4x20)"],
      notes: "Quads are absolutely toast. Focused on deep squat depth."
    },
    {
      id: "ev-3",
      date: "2026-07-03",
      type: "rest",
      title: "Active Recovery Stretching",
      focus: "Full Body Flexibility",
      duration: 20,
      calories: 90,
      exercises: ["Hamstring Stretch (2 mins)", "Cobra Stretch (3 mins)", "Foam Rolling Legs (10 mins)"],
      notes: "Super stiff from squats. Foam rolling helped release tension."
    },
    {
      id: "ev-4",
      date: "2026-07-04",
      type: "completed",
      title: "Back & Biceps Pull Focus",
      focus: "Lats, Rhomboids & Arms",
      duration: 50,
      calories: 380,
      exercises: ["Weighted Pull-ups (4x6)", "Barbell Rows (3x8)", "Incline Dumbbell Curls (3x12)", "Hammer Curls (3x12)"],
      notes: "Strict form on bicep curls. Mind-muscle connection was stellar."
    },
    {
      id: "ev-5",
      date: "2026-07-05",
      type: "completed",
      title: "HIIT Endurance Blast",
      focus: "Cardiovascular System",
      duration: 35,
      calories: 350,
      exercises: ["Kettlebell Swings (4x20)", "Burpees (4x15)", "Mountain Climbers (4x40)", "Jump Rope (5 mins)"],
      notes: "Sweated bucketloads. High average heart rate."
    },
    {
      id: "ev-6",
      date: "2026-07-06",
      type: "rest",
      title: "Passive Rest Day",
      focus: "Muscle Repair & Sleep",
      notes: "Fully rested. Focused on high protein and dynamic mobility walks."
    },
    {
      id: "ev-7",
      date: "2026-07-08",
      type: "scheduled",
      title: "Core Stability & Calisthenics",
      focus: "Abs, Obliques & Core",
      exercises: ["Plank Hold (3x60s)", "Hanging Leg Raises (3x15)", "Russian Twists (3x30)", "Push-ups to Failure (3 sets)"],
      notes: "Scheduled for early morning before work."
    },
    {
      id: "ev-8",
      date: "2026-07-10",
      type: "scheduled",
      title: "Heavy Deadlift Day",
      focus: "Posterior Chain",
      exercises: ["Conventional Deadlifts (5x5)", "Lying Leg Curls (3x10)", "Lat Pulldowns (4x12)", "Face Pulls (3x15)"],
      notes: "Targeting a solid pull day."
    },
    {
      id: "ev-9",
      date: "2026-07-12",
      type: "scheduled",
      title: "Leg Day & Abs Focus",
      focus: "Quads & Core",
      exercises: ["Bulgarian Split Squats (3x10)", "Leg Extensions (3x15)", "Plank Shoulder Taps (3x20)", "Bicycle Crunhes (3x25)"],
      notes: "Scheduled for today! Stay consistent!"
    },
    {
      id: "ev-10",
      date: "2026-07-14",
      type: "scheduled",
      title: "Shoulder & Arm Sculpting",
      focus: "Deltoids & Arms",
      exercises: ["Dumbbell Shoulder Press (3x10)", "Dips (3x12)", "EZ-Bar Preacher Curls (3x10)", "Tricep Overhead Press (3x12)"],
      notes: "Mid-week pump day."
    },
    {
      id: "ev-11",
      date: "2026-07-16",
      type: "rest",
      title: "Yoga and Mobility Rest",
      focus: "Joint Health",
      notes: "Light flow sequence to open hips and shoulders."
    },
    {
      id: "ev-12",
      date: "2026-07-17",
      type: "scheduled",
      title: "Full Body Conditioning",
      focus: "Full Body Work",
      exercises: ["Goblet Squats (3x12)", "Dumbbell Rows (3x10)", "Push-ups (3x15)", "Kettlebell Clean & Press (3x10)"],
      notes: "Total body strength-endurance."
    }
  ]);

  // Selected Day state for view details modal
  const [selectedDayEvents, setSelectedDayEvents] = useState<{ day: number; dateStr: string; event: CalendarEvent | null } | null>(null);

  // Scheduling Form state
  const [isAddingEvent, setIsAddingEvent] = useState(false);
  const [newEventType, setNewEventType] = useState<"scheduled" | "completed" | "rest">("scheduled");
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventFocus, setNewEventFocus] = useState("");
  const [newEventDuration, setNewEventDuration] = useState("45");
  const [newEventCalories, setNewEventCalories] = useState("350");
  const [newEventExercises, setNewEventExercises] = useState("");
  const [newEventNotes, setNewEventNotes] = useState("");

  // Complete workout log sub-form state (when completing a scheduled workout)
  const [isCompletingWorkout, setIsCompletingWorkout] = useState(false);
  const [completeDuration, setCompleteDuration] = useState("45");
  const [completeCalories, setCompleteCalories] = useState("320");
  const [completeNotes, setCompleteNotes] = useState("");

  // Helper arrays for calendar
  const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  // Fetch days in current month
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  // Fetch starting day (0-6) of the current month
  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDayIndex = getFirstDayOfMonth(currentYear, currentMonth);

  // Navigation handlers
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
    setSelectedDayEvents(null);
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
    setSelectedDayEvents(null);
  };

  // Helper to format date string to YYYY-MM-DD
  const formatDateString = (dayNum: number) => {
    const mm = String(currentMonth + 1).padStart(2, "0");
    const dd = String(dayNum).padStart(2, "0");
    return `${currentYear}-${mm}-${dd}`;
  };

  // Check if a specific date is "Today" in system context (July 12, 2026)
  const isTodayDate = (dayNum: number) => {
    return currentYear === 2026 && currentMonth === 6 && dayNum === 12;
  };

  // Handle cell click
  const handleDayClick = (dayNum: number) => {
    const dateStr = formatDateString(dayNum);
    const event = events.find(e => e.date === dateStr) || null;
    setSelectedDayEvents({ day: dayNum, dateStr, event });
    // Clear sub-states
    setIsAddingEvent(false);
    setIsCompletingWorkout(false);
  };

  // Open the add schedule dialog
  const handleOpenAddEvent = () => {
    if (!selectedDayEvents) return;
    // Preset some sensible defaults
    setNewEventTitle("");
    setNewEventFocus("");
    setNewEventDuration("45");
    setNewEventCalories("350");
    setNewEventExercises("");
    setNewEventNotes("");
    setNewEventType("scheduled");
    setIsAddingEvent(true);
  };

  // Save the scheduled or completed session
  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDayEvents || !newEventTitle.trim()) return;

    const exercisesArray = newEventExercises
      .split("\n")
      .map(line => line.trim())
      .filter(line => line.length > 0);

    const newEvent: CalendarEvent = {
      id: `ev-${Date.now()}`,
      date: selectedDayEvents.dateStr,
      type: newEventType,
      title: newEventTitle,
      focus: newEventFocus || "Full Body",
      duration: newEventType !== "rest" ? parseInt(newEventDuration) || 45 : undefined,
      calories: newEventType !== "rest" ? parseInt(newEventCalories) || 300 : undefined,
      exercises: exercisesArray.length > 0 ? exercisesArray : undefined,
      notes: newEventNotes || undefined
    };

    // Filter existing events on this date and add new one
    setEvents(prev => [...prev.filter(ev => ev.date !== selectedDayEvents.dateStr), newEvent]);
    setSelectedDayEvents(prev => prev ? { ...prev, event: newEvent } : null);
    setIsAddingEvent(false);

    // Give visual reward for adding a session
    if (onAddXP) {
      onAddXP(30); // 30 XP for organizing/scheduling
    }
  };

  // Complete a scheduled workout
  const handleCompleteWorkout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDayEvents || !selectedDayEvents.event) return;

    const updatedEvent: CalendarEvent = {
      ...selectedDayEvents.event,
      type: "completed",
      duration: parseInt(completeDuration) || 45,
      calories: parseInt(completeCalories) || 320,
      notes: completeNotes || selectedDayEvents.event.notes || "Workout completed successfully!"
    };

    setEvents(prev => prev.map(ev => ev.id === selectedDayEvents.event?.id ? updatedEvent : ev));
    setSelectedDayEvents(prev => prev ? { ...prev, event: updatedEvent } : null);
    setIsCompletingWorkout(false);

    // Give nice level XP reward!
    if (onAddXP) {
      onAddXP(100); // Massive 100 XP for workout completion
    }
  };

  // Delete event
  const handleDeleteEvent = () => {
    if (!selectedDayEvents || !selectedDayEvents.event) return;
    const eventId = selectedDayEvents.event.id;
    setEvents(prev => prev.filter(ev => ev.id !== eventId));
    setSelectedDayEvents(prev => prev ? { ...prev, event: null } : null);
  };

  return (
    <div className="lg:col-span-2 bg-[#1E293B] border-[1.5px] border-slate-700/50 rounded-[20px] p-6 shadow-sm flex flex-col justify-between">
      <div>
        {/* Header navigation */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-700/40 pb-4 mb-5 gap-4">
          <div>
            <h3 className="text-lg font-display font-bold text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              Monthly Training Scheduler
            </h3>
            <p className="text-[11px] text-text-secondary font-mono uppercase tracking-wider mt-1">
              Organize workouts, completed sessions & recovery
            </p>
          </div>

          <div className="flex items-center gap-2 self-stretch sm:self-auto justify-between bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-1">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 hover:bg-[#1E293B] text-[#94A3B8] hover:text-white rounded-[8px] transition-all cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-mono text-xs font-bold text-white px-3 uppercase tracking-widest min-w-[120px] text-center">
              {MONTHS[currentMonth]} {currentYear}
            </span>
            <button
              onClick={handleNextMonth}
              className="p-1.5 hover:bg-[#1E293B] text-[#94A3B8] hover:text-white rounded-[8px] transition-all cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[10px] uppercase tracking-wider text-text-secondary mb-4 bg-[#0F172A]/30 p-2.5 rounded-[12px] border border-slate-700/20">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/20 border border-emerald-500"></span>
            <span>Completed</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500/20 border border-blue-500"></span>
            <span>Scheduled</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/10 border border-amber-500/50"></span>
            <span>Rest Day</span>
          </div>
          <div className="flex items-center gap-1.5 ml-auto">
            <span className="w-2.5 h-2.5 rounded-sm bg-primary/20 border border-primary animate-pulse"></span>
            <span>Today</span>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-2 font-mono text-center mb-6">
          {DAYS_OF_WEEK.map((dayName, idx) => (
            <span key={idx} className="text-[10px] text-text-muted font-bold uppercase tracking-widest pb-1">
              {dayName}
            </span>
          ))}

          {/* Empty cells for leading days */}
          {Array.from({ length: firstDayIndex }).map((_, idx) => (
            <div key={`empty-${idx}`} className="aspect-square bg-transparent rounded-[10px] border border-transparent"></div>
          ))}

          {/* Actual days of the month */}
          {Array.from({ length: daysInMonth }).map((_, dIdx) => {
            const dayNum = dIdx + 1;
            const dateStr = formatDateString(dayNum);
            const event = events.find(e => e.date === dateStr);
            const today = isTodayDate(dayNum);

            let dayStyle = "bg-[#0F172A]/40 border-slate-700/40 text-[#64748B] hover:border-slate-500 hover:text-white";
            let typeBadge = null;

            if (event) {
              if (event.type === "completed") {
                dayStyle = "bg-emerald-950/20 border-emerald-500 text-emerald-400 font-bold hover:border-emerald-400 hover:bg-emerald-950/30";
                typeBadge = <Zap className="w-2.5 h-2.5 text-emerald-400 animate-pulse mt-0.5" />;
              } else if (event.type === "scheduled") {
                dayStyle = "bg-blue-950/20 border-blue-500 text-blue-400 font-medium hover:border-blue-400 hover:bg-blue-950/30";
                typeBadge = <Dumbbell className="w-2.5 h-2.5 text-blue-400 mt-0.5" />;
              } else if (event.type === "rest") {
                dayStyle = "bg-amber-950/10 border-amber-500/50 text-amber-500 hover:border-amber-400 hover:bg-amber-950/20";
                typeBadge = <Coffee className="w-2.5 h-2.5 text-amber-500 mt-0.5" />;
              }
            }

            if (today) {
              dayStyle += " ring-2 ring-primary ring-offset-2 ring-offset-[#1E293B]";
            }

            const isSelected = selectedDayEvents?.day === dayNum;

            return (
              <motion.button
                key={dIdx}
                onClick={() => handleDayClick(dayNum)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`aspect-square rounded-[10px] border flex flex-col items-center justify-between p-1.5 transition-all cursor-pointer relative ${dayStyle} ${
                  isSelected ? "ring-2 ring-white/50" : ""
                }`}
              >
                <div className="flex justify-between items-center w-full">
                  <span className={`text-xs ${today ? "bg-primary text-white w-5 h-5 flex items-center justify-center rounded-full font-bold" : ""}`}>
                    {dayNum}
                  </span>
                  {typeBadge}
                </div>

                {/* Micro preview on desktop */}
                {event && (
                  <span className="hidden md:block text-[8px] truncate max-w-full uppercase font-black tracking-wider leading-none text-center opacity-80 mb-0.5">
                    {event.type === "rest" ? "REST" : event.focus.split(",")[0] || "FIT"}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Panel / Modal (Integrated at bottom of container or fully responsive) */}
      <div className="border-t border-slate-700/40 pt-4">
        <AnimatePresence mode="wait">
          {selectedDayEvents ? (
            <motion.div
              key="details"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-[#0F172A]/70 p-4 rounded-[16px] border border-slate-700/40"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <span className="font-mono text-[9px] text-text-muted uppercase tracking-widest block mb-0.5">
                    Day Details • {selectedDayEvents.dateStr} {isTodayDate(selectedDayEvents.day) && " (Today)"}
                  </span>
                  <h4 className="text-sm font-display font-bold text-white flex items-center gap-1.5">
                    {selectedDayEvents.event ? (
                      <>
                        {selectedDayEvents.event.type === "completed" && <CheckCircle className="w-4 h-4 text-emerald-400" />}
                        {selectedDayEvents.event.type === "scheduled" && <Dumbbell className="w-4 h-4 text-blue-400" />}
                        {selectedDayEvents.event.type === "rest" && <Coffee className="w-4 h-4 text-amber-500" />}
                        {selectedDayEvents.event.title}
                      </>
                    ) : (
                      "No Session Scheduled"
                    )}
                  </h4>
                </div>
                <button
                  onClick={() => setSelectedDayEvents(null)}
                  className="p-1 text-text-muted hover:text-white rounded-full hover:bg-slate-800 transition-all cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {selectedDayEvents.event ? (
                <div className="space-y-3">
                  {/* Event Details Row */}
                  <div className="flex flex-wrap gap-4 text-xs font-mono text-text-secondary">
                    {selectedDayEvents.event.focus && (
                      <div className="flex items-center gap-1 bg-slate-800/40 px-2.5 py-1 rounded-full border border-slate-700/30">
                        <Activity className="w-3.5 h-3.5 text-primary" />
                        <span>Focus: {selectedDayEvents.event.focus}</span>
                      </div>
                    )}
                    {selectedDayEvents.event.duration && (
                      <div className="flex items-center gap-1 bg-slate-800/40 px-2.5 py-1 rounded-full border border-slate-700/30">
                        <Clock className="w-3.5 h-3.5 text-blue-400" />
                        <span>Duration: {selectedDayEvents.event.duration} mins</span>
                      </div>
                    )}
                    {selectedDayEvents.event.calories && (
                      <div className="flex items-center gap-1 bg-slate-800/40 px-2.5 py-1 rounded-full border border-slate-700/30">
                        <Flame className="w-3.5 h-3.5 text-orange-400" />
                        <span>Burnt: {selectedDayEvents.event.calories} kcal</span>
                      </div>
                    )}
                  </div>

                  {/* Exercises list */}
                  {selectedDayEvents.event.exercises && selectedDayEvents.event.exercises.length > 0 && (
                    <div className="bg-[#0F172A]/40 p-3 rounded-[12px] border border-slate-700/30">
                      <p className="font-mono text-[9px] uppercase tracking-widest text-text-muted mb-1.5 flex items-center gap-1">
                        <CheckSquare className="w-3.5 h-3.5 text-primary" /> Exercises Blueprint
                      </p>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-[#CBD5E1]">
                        {selectedDayEvents.event.exercises.map((ex, i) => (
                          <li key={i} className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                            <span>{ex}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Notes */}
                  {selectedDayEvents.event.notes && (
                    <p className="text-[11px] text-text-secondary leading-relaxed bg-[#0F172A]/20 p-2.5 rounded-[12px] border border-slate-700/10 italic">
                      💡 {selectedDayEvents.event.notes}
                    </p>
                  )}

                  {/* Action Buttons */}
                  <div className="flex items-center justify-between gap-2 pt-2">
                    <div className="flex gap-2">
                      {selectedDayEvents.event.type === "scheduled" && !isCompletingWorkout && (
                        <button
                          onClick={() => setIsCompletingWorkout(true)}
                          className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-[#0F172A] font-bold text-xs uppercase tracking-wider rounded-[8px] flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                        >
                          <Check className="w-4 h-4 font-black" />
                          Log Completion (+100 XP)
                        </button>
                      )}
                    </div>

                    <button
                      onClick={handleDeleteEvent}
                      className="px-3 py-2 bg-red-950/40 text-red-400 hover:bg-red-900/40 hover:text-red-300 rounded-[8px] font-mono text-[10px] uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer border border-red-900/20 ml-auto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete Event
                    </button>
                  </div>

                  {/* Sub-form: Logging Workout Completion */}
                  {isCompletingWorkout && (
                    <motion.form
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      onSubmit={handleCompleteWorkout}
                      className="mt-3 p-3 bg-[#1E293B] border border-slate-700/50 rounded-[12px] space-y-3 text-xs"
                    >
                      <div className="flex justify-between items-center pb-1 border-b border-slate-700/20">
                        <span className="font-bold text-emerald-400 uppercase tracking-wider font-mono text-[10px]">
                          Complete Scheduled Workout
                        </span>
                        <button
                          type="button"
                          onClick={() => setIsCompletingWorkout(false)}
                          className="text-text-muted hover:text-white"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[9px] uppercase tracking-wider text-text-muted mb-1 font-mono">
                            Actual Duration (mins)
                          </label>
                          <input
                            type="number"
                            value={completeDuration}
                            onChange={(e) => setCompleteDuration(e.target.value)}
                            className="w-full bg-[#0F172A] border border-slate-700/50 p-2 rounded-[8px] text-white focus:outline-none focus:border-emerald-500 font-mono"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] uppercase tracking-wider text-text-muted mb-1 font-mono">
                            Estimated Calories Burned
                          </label>
                          <input
                            type="number"
                            value={completeCalories}
                            onChange={(e) => setCompleteCalories(e.target.value)}
                            className="w-full bg-[#0F172A] border border-slate-700/50 p-2 rounded-[8px] text-white focus:outline-none focus:border-emerald-500 font-mono"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[9px] uppercase tracking-wider text-text-muted mb-1 font-mono">
                          Workout Reflection / Notes
                        </label>
                        <textarea
                          value={completeNotes}
                          onChange={(e) => setCompleteNotes(e.target.value)}
                          placeholder="How did you feel? Sets hit? Heavy lifts?"
                          rows={2}
                          className="w-full bg-[#0F172A] border border-slate-700/50 p-2 rounded-[8px] text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 font-sans"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-[#0F172A] font-bold uppercase text-[10px] tracking-widest rounded-[8px] cursor-pointer"
                      >
                        Confirm Workout Completion (+100 XP)
                      </button>
                    </motion.form>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <Calendar className="w-8 h-8 text-slate-600 mb-2" />
                  <p className="text-xs text-[#CBD5E1] font-medium">No workout logged or scheduled for this date</p>
                  <p className="text-[10px] text-text-muted font-mono uppercase mt-1 max-w-xs leading-relaxed">
                    Log completed recovery sessions, rest parameters, or plan upcoming target sets.
                  </p>

                  {!isAddingEvent && (
                    <button
                      onClick={handleOpenAddEvent}
                      className="mt-4 px-4 py-2 bg-primary hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wider rounded-[8px] flex items-center gap-1 transition-all cursor-pointer shadow-md"
                    >
                      <Plus className="w-4 h-4" />
                      Plan or Log Workout
                    </button>
                  )}
                </div>
              )}

              {/* Sub-form: Adding / Scheduling a session */}
              {isAddingEvent && (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  onSubmit={handleSaveEvent}
                  className="mt-3 p-4 bg-[#1E293B] border border-slate-700/50 rounded-[12px] space-y-3 text-xs"
                >
                  <div className="flex justify-between items-center pb-2 border-b border-slate-700/20">
                    <span className="font-bold text-primary uppercase tracking-wider font-mono text-[10px]">
                      Schedule or Log Event
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsAddingEvent(false)}
                      className="text-text-muted hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Event Type selector */}
                  <div className="grid grid-cols-3 gap-2 p-1 bg-[#0F172A] rounded-[8px] border border-slate-700/50">
                    {(["scheduled", "completed", "rest"] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setNewEventType(type)}
                        className={`py-1 rounded-[6px] text-[9px] font-mono font-bold uppercase transition-all cursor-pointer ${
                          newEventType === type
                            ? type === "completed"
                              ? "bg-emerald-500 text-slate-950"
                              : type === "rest"
                              ? "bg-amber-500 text-slate-950"
                              : "bg-primary text-white"
                            : "text-text-muted hover:text-white"
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[9px] uppercase tracking-wider text-text-muted mb-1 font-mono">
                        Event Title
                      </label>
                      <input
                        type="text"
                        value={newEventTitle}
                        onChange={(e) => setNewEventTitle(e.target.value)}
                        placeholder={newEventType === "rest" ? "Passive Rest / Stretch" : "Upper Chest Focus"}
                        className="w-full bg-[#0F172A] border border-slate-700/50 p-2 rounded-[8px] text-white focus:outline-none focus:border-primary placeholder-slate-600"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase tracking-wider text-text-muted mb-1 font-mono">
                        Target Focus
                      </label>
                      <input
                        type="text"
                        value={newEventFocus}
                        onChange={(e) => setNewEventFocus(e.target.value)}
                        placeholder="e.g. Chest, Legs, Flexibility"
                        className="w-full bg-[#0F172A] border border-slate-700/50 p-2 rounded-[8px] text-white focus:outline-none focus:border-primary placeholder-slate-600"
                      />
                    </div>
                  </div>

                  {newEventType !== "rest" && (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[9px] uppercase tracking-wider text-text-muted mb-1 font-mono">
                          Duration (minutes)
                        </label>
                        <input
                          type="number"
                          value={newEventDuration}
                          onChange={(e) => setNewEventDuration(e.target.value)}
                          className="w-full bg-[#0F172A] border border-slate-700/50 p-2 rounded-[8px] text-white focus:outline-none focus:border-primary font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] uppercase tracking-wider text-text-muted mb-1 font-mono">
                          Burnt Target (kcal)
                        </label>
                        <input
                          type="number"
                          value={newEventCalories}
                          onChange={(e) => setNewEventCalories(e.target.value)}
                          className="w-full bg-[#0F172A] border border-slate-700/50 p-2 rounded-[8px] text-white focus:outline-none focus:border-primary font-mono"
                        />
                      </div>
                    </div>
                  )}

                  {newEventType !== "rest" && (
                    <div>
                      <label className="block text-[9px] uppercase tracking-wider text-text-muted mb-1 font-mono flex justify-between items-center">
                        <span>Exercises List (one per line)</span>
                        <span className="text-[8px] text-slate-500 italic">Optional</span>
                      </label>
                      <textarea
                        value={newEventExercises}
                        onChange={(e) => setNewEventExercises(e.target.value)}
                        placeholder="Bench Press (4x10)&#10;Incline Dumbbell Flys (3x12)"
                        rows={3}
                        className="w-full bg-[#0F172A] border border-slate-700/50 p-2 rounded-[8px] text-white placeholder-slate-600 focus:outline-none focus:border-primary font-mono text-[10px]"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-[9px] uppercase tracking-wider text-text-muted mb-1 font-mono">
                      Special Notes / Recovery Focus
                    </label>
                    <textarea
                      value={newEventNotes}
                      onChange={(e) => setNewEventNotes(e.target.value)}
                      placeholder="e.g. Ensure slow negatives, focus on hydration."
                      rows={2}
                      className="w-full bg-[#0F172A] border border-slate-700/50 p-2 rounded-[8px] text-white placeholder-slate-600 focus:outline-none focus:border-primary"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-primary hover:bg-blue-600 text-white font-bold uppercase text-[10px] tracking-widest rounded-[8px] cursor-pointer shadow-md"
                  >
                    Save Event to Calendar
                  </button>
                </motion.form>
              )}
            </motion.div>
          ) : (
            <div className="bg-[#0F172A]/40 p-4 rounded-[16px] border border-slate-700/30 flex items-center gap-3">
              <Info className="w-5 h-5 text-primary shrink-0" />
              <p className="text-[11px] text-[#A0AEC0] leading-relaxed">
                <span className="font-bold text-white font-mono">Interaction Tip:</span> Tap any calendar day above to view comprehensive log details, complete planned schedules for <span className="text-primary font-bold">+100 XP</span> bonuses, or customize upcoming muscle group blueprints!
              </p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

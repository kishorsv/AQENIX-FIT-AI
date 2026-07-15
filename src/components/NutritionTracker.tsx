import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Coffee,
  Apple,
  Soup,
  Flame,
  Heart,
  RefreshCw,
  Plus,
  Trash2,
  Droplets,
  Compass,
  Calculator,
  Sparkles,
  BookOpen,
  Clock,
  Moon,
  Info,
  Calendar,
  Bell,
  Award,
  TrendingUp,
  Sliders,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Coins,
  Shield,
  Zap,
  ChevronRight,
  Sparkle,
  Camera
} from "lucide-react";
import SmartPlateScanner from "./SmartPlateScanner";

interface NutritionTrackerProps {
  onEarnXP: (amount: number) => void;
  userWeight: number;
  userHeight: number;
  userAge: number;
}

interface MealLog {
  id: string;
  type: "Breakfast" | "Morning Snack" | "Lunch" | "Evening Snack" | "Dinner";
  recommendedTime: string;
  timeLogged: string;
  logged: boolean;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  fiber: number;
  waterIntake: number; // in mL
  items: string[];
  vegetables?: string;
  healthyFats?: string;
  fruits?: string;
  nuts?: string;
  proteinSnack?: string;
  healthySnack?: string;
}

interface FoodPreset {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  fiber: number;
  items: string[];
  vegetables?: string;
  healthyFats?: string;
  fruits?: string;
  nuts?: string;
  proteinSnack?: string;
  healthySnack?: string;
}

export default function NutritionTracker({ onEarnXP, userWeight = 75, userHeight = 175, userAge = 26 }: NutritionTrackerProps) {
  // Navigation inside Lifestyle Manager
  const [activeTab, setActiveTab] = useState<"dashboard" | "meals" | "smart-plate" | "hydration" | "sleep" | "coach">("dashboard");

  const handleSmartPlateLog = (
    key: "breakfast" | "morningSnack" | "lunch" | "eveningSnack" | "dinner",
    data: {
      mealName: string;
      calories: number;
      protein: number;
      carbs: number;
      fats: number;
      fiber: number;
      items: string[];
    }
  ) => {
    setMeals((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        logged: true,
        calories: data.calories,
        protein: data.protein,
        carbs: data.carbs,
        fats: data.fats,
        fiber: data.fiber,
        items: data.items,
        timeLogged: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      }
    }));
    
    setFitCoins((prev) => prev + 50);
    onEarnXP(50);
    triggerAlert(`Logged scanned "${data.mealName}" to ${key === "morningSnack" ? "Morning Snack" : key === "eveningSnack" ? "Evening Snack" : key}! +50 XP and +50 Fit Coins claimed.`, "coin");
  };

  // Meal IDs list to enforce type safety
  const mealKeys = ["breakfast", "morningSnack", "lunch", "eveningSnack", "dinner"] as const;
  type MealKey = typeof mealKeys[number];

  // 1. MEAL SCHEDULE STATE
  const [meals, setMeals] = useState<Record<MealKey, MealLog>>({
    breakfast: {
      id: "breakfast",
      type: "Breakfast",
      recommendedTime: "07:30 AM",
      timeLogged: "08:15 AM",
      logged: true,
      calories: 450,
      protein: 25,
      carbs: 55,
      fats: 12,
      fiber: 8,
      waterIntake: 500,
      items: ["Oatmeal with Milk", "Banana", "Honey"]
    },
    morningSnack: {
      id: "morningSnack",
      type: "Morning Snack",
      recommendedTime: "10:30 AM",
      timeLogged: "10:45 AM",
      logged: true,
      calories: 180,
      protein: 10,
      carbs: 22,
      fats: 4,
      fiber: 4,
      waterIntake: 400,
      items: ["Greek Yogurt", "Mixed Berries"]
    },
    lunch: {
      id: "lunch",
      type: "Lunch",
      recommendedTime: "01:00 PM",
      timeLogged: "--:--",
      logged: false,
      calories: 0,
      protein: 0,
      carbs: 0,
      fats: 0,
      fiber: 0,
      waterIntake: 0,
      items: []
    },
    eveningSnack: {
      id: "eveningSnack",
      type: "Evening Snack",
      recommendedTime: "04:30 PM",
      timeLogged: "--:--",
      logged: false,
      calories: 0,
      protein: 0,
      carbs: 0,
      fats: 0,
      fiber: 0,
      waterIntake: 0,
      items: []
    },
    dinner: {
      id: "dinner",
      type: "Dinner",
      recommendedTime: "07:30 PM",
      timeLogged: "--:--",
      logged: false,
      calories: 0,
      protein: 0,
      carbs: 0,
      fats: 0,
      fiber: 0,
      waterIntake: 0,
      items: []
    }
  });

  // Food items helpers to quick-log
  const FOOD_PRESETS: Record<MealKey, FoodPreset> = {
    breakfast: { calories: 450, protein: 25, carbs: 55, fats: 12, fiber: 8, items: ["Oatmeal with Milk", "Banana", "Honey"] },
    morningSnack: { calories: 180, protein: 10, carbs: 22, fats: 4, fiber: 4, items: ["Greek Yogurt", "Mixed Berries"] },
    lunch: { calories: 650, protein: 42, carbs: 70, fats: 18, fiber: 9, items: ["Grilled Chicken Breast", "Basmati Rice", "Broccoli"], vegetables: "Steamed Broccoli & Carrot mix" },
    eveningSnack: { calories: 220, protein: 15, carbs: 18, fats: 8, fiber: 5, items: ["Almonds & Walnuts", "Protein Whey shake", "Apple"], fruits: "Red Delicious Apple", nuts: "Almonds & Walnuts mix" },
    dinner: { calories: 550, protein: 35, carbs: 45, fats: 14, fiber: 10, items: ["Baked Paneer", "Whole Wheat Roti", "Mixed Garden Greens"], vegetables: "Spinach & Cucumber salad", healthyFats: "Olive oil dressing" }
  };

  // 2. WATER SCHEDULE STATE
  const [weather, setWeather] = useState<"Mild" | "Hot" | "Cold">("Mild");
  const [trainingLoad, setTrainingLoad] = useState<"Light" | "Moderate" | "Heavy">("Moderate");
  
  // Calculate dynamic baseline water goal: baseline is 3000 mL + adjustments
  const calculatedWaterGoal = (() => {
    let base = 3000;
    if (userWeight > 80) base += 500;
    if (weather === "Hot") base += 500;
    if (weather === "Cold") base -= 300;
    if (trainingLoad === "Heavy") base += 800;
    if (trainingLoad === "Light") base -= 200;
    return base;
  })();

  const [waterML, setWaterML] = useState(1800);

  // Suggested Hourly Reminders checklists (Simulated)
  const [waterReminders, setWaterReminders] = useState([
    { id: "rem_1", time: "07:00 AM", amount: 500, completed: true, title: "Wake-up Hydration ritual" },
    { id: "rem_2", time: "09:00 AM", amount: 300, completed: true, title: "Post-Breakfast sip" },
    { id: "rem_3", time: "11:00 AM", amount: 400, completed: true, title: "Mid-Morning mental clarity" },
    { id: "rem_4", time: "01:00 PM", amount: 500, completed: false, title: "Pre-Lunch metabolic prep" },
    { id: "rem_5", time: "03:00 PM", amount: 400, completed: false, title: "Mid-Afternoon vitality glass" },
    { id: "rem_6", time: "05:00 PM", amount: 400, completed: false, title: "Pre-Workout hydration" },
    { id: "rem_7", time: "07:00 PM", amount: 500, completed: false, title: "Dinner accompaniment" },
    { id: "rem_8", time: "09:00 PM", amount: 500, completed: false, title: "Night recovery replenishment" }
  ]);

  // 3. SLEEP SCHEDULE STATE
  const [sleepLog, setSleepLog] = useState({
    bedtimeRecommended: "10:00 PM",
    wakeTimeRecommended: "06:00 AM",
    bedtimeLogged: "10:15 PM",
    wakeTimeLogged: "06:15 AM",
    duration: 8.0,
    quality: 5, // 1 to 5 stars
    consistency: "Consistent", // "Consistent" | "Irregular"
    interruptions: "None", // "None" | "1 time" | "2+ times"
    isLoggedToday: true
  });

  // Rewards states from LocalStorage or default
  const [fitCoins, setFitCoins] = useState(() => {
    const saved = localStorage.getItem("ayqenix_coins");
    return saved ? parseInt(saved, 10) : 250;
  });

  const [earnedBadges, setEarnedBadges] = useState<string[]>(() => {
    const saved = localStorage.getItem("ayqenix_unlocked_badges");
    return saved ? JSON.parse(saved) : ["Early Bird"];
  });

  const [notificationMsg, setNotificationMsg] = useState<{ text: string; type: "success" | "badge" | "coin" } | null>(null);

  // Sync coins
  useEffect(() => {
    localStorage.setItem("ayqenix_coins", fitCoins.toString());
  }, [fitCoins]);

  // Sync badges
  useEffect(() => {
    localStorage.setItem("ayqenix_unlocked_badges", JSON.stringify(earnedBadges));
  }, [earnedBadges]);

  const triggerAlert = (text: string, type: "success" | "badge" | "coin" = "success") => {
    setNotificationMsg({ text, type });
    setTimeout(() => {
      setNotificationMsg(null);
    }, 4500);
  };

  // 4. DAILY ADHERENCE SCORING ENGINES (EXACTLY AS PRD)

  // A. Nutrition Score Calculation
  // - All meals logged and nutrition goals met: 100%
  // - One meal missed (4 logged): 80%
  // - Two meals missed (3 logged): 60%
  // - Three or more meals missed (<=2 logged): 40% or below
  const totalMealsCount = mealKeys.length; // 5
  const loggedMealsCount = mealKeys.filter(key => meals[key].logged).length;

  const nutritionScore = (() => {
    if (loggedMealsCount === 5) return 100;
    if (loggedMealsCount === 4) return 80;
    if (loggedMealsCount === 3) return 60;
    if (loggedMealsCount === 2) return 40;
    if (loggedMealsCount === 1) return 20;
    return 0;
  })();

  // B. Hydration Score Calculation
  // - 100% of water goal reached: 100%
  // - 75% reached: 75%
  // - 50% reached: 50%
  // - 25% reached: 25%
  // - No water logged: 0%
  const hydrationPct = (waterML / calculatedWaterGoal) * 100;
  const hydrationScore = (() => {
    if (hydrationPct >= 100) return 100;
    if (hydrationPct >= 75) return 75;
    if (hydrationPct >= 50) return 50;
    if (hydrationPct >= 25) return 25;
    return 0;
  })();

  // C. Sleep Score Calculation
  // - 8+ hours with consistent schedule: 100%
  // - 7 hours: 90%
  // - 6 hours: 75%
  // - 5 hours: 60%
  // - Less than 5 hours: 40% or below
  const sleepScore = (() => {
    const hrs = sleepLog.duration;
    if (hrs >= 8.0 && sleepLog.consistency === "Consistent") return 100;
    if (hrs >= 8.0) return 90; // slightly docked for inconsistency
    if (hrs >= 7.0) return 90;
    if (hrs >= 6.0) return 75;
    if (hrs >= 5.0) return 60;
    return 40; // less than 5
  })();

  // Check and unlock master badges
  useEffect(() => {
    if (nutritionScore === 100 && !earnedBadges.includes("Nutrition Master")) {
      const updated = [...earnedBadges, "Nutrition Master"];
      setEarnedBadges(updated);
      setFitCoins(c => c + 150);
      onEarnXP(100);
      triggerAlert("UNLOCKED: Nutrition Master Badge! All daily meal schedules satisfied (+100 XP, +150 Coins)", "badge");
    }
  }, [nutritionScore]);

  useEffect(() => {
    if (hydrationScore === 100 && !earnedBadges.includes("Hydration Hero")) {
      const updated = [...earnedBadges, "Hydration Hero"];
      setEarnedBadges(updated);
      setFitCoins(c => c + 150);
      onEarnXP(100);
      triggerAlert("UNLOCKED: Hydration Hero Badge! Dynamic water targets met (+100 XP, +150 Coins)", "badge");
    }
  }, [hydrationScore]);

  useEffect(() => {
    if (sleepScore === 100 && !earnedBadges.includes("Sleep Champion")) {
      const updated = [...earnedBadges, "Sleep Champion"];
      setEarnedBadges(updated);
      setFitCoins(c => c + 150);
      onEarnXP(100);
      triggerAlert("UNLOCKED: Sleep Champion Badge! Rest schedule optimized perfectly (+100 XP, +150 Coins)", "badge");
    }
  }, [sleepLog]);

  // Handle logging of meals
  const logMealItem = (key: MealKey, customData?: FoodPreset) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    let data = customData || FOOD_PRESETS[key];
    if (!data) {
      data = { calories: 400, protein: 25, carbs: 45, fats: 10, fiber: 5, items: ["Standard Diet Option"] };
    }

    setMeals(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        logged: true,
        timeLogged: timeStr,
        calories: data.calories,
        protein: data.protein,
        carbs: data.carbs,
        fats: data.fats,
        fiber: data.fiber || 5,
        waterIntake: 400, // standard glass of water auto logged with meal
        items: data.items,
        vegetables: data.vegetables,
        healthyFats: data.healthyFats,
        fruits: data.fruits,
        nuts: data.nuts,
        proteinSnack: data.proteinSnack,
        healthySnack: data.healthySnack
      }
    }));

    // Auto increment logged water
    setWaterML(prev => Math.min(6000, prev + 400));
    
    setFitCoins(c => c + 15);
    onEarnXP(25);
    triggerAlert(`Successfully logged ${meals[key].type}! Earned +25 XP and +15 Fit Coins.`, "success");
  };

  const removeMealLog = (key: MealKey) => {
    setMeals(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        logged: false,
        timeLogged: "--:--",
        calories: 0,
        protein: 0,
        carbs: 0,
        fats: 0,
        fiber: 0,
        waterIntake: 0,
        items: []
      }
    }));
    triggerAlert(`Removed ${meals[key].type} log. Daily nutrition score recalculated.`, "success");
  };

  // Water incrementers
  const handleLogWater = (amount: number) => {
    setWaterML(prev => {
      const next = Math.min(6000, prev + amount);
      if (next >= calculatedWaterGoal && prev < calculatedWaterGoal) {
        onEarnXP(50);
        setFitCoins(c => c + 30);
      }
      return next;
    });
    setFitCoins(c => c + 5);
    onEarnXP(10);
    triggerAlert(`Hydrated +${amount} mL! Recorded into lifestyle telemetry.`, "success");
  };

  const toggleWaterReminderCheck = (id: string, amount: number) => {
    setWaterReminders(prev =>
      prev.map(r => {
        if (r.id === id) {
          const nextCompleted = !r.completed;
          if (nextCompleted) {
            handleLogWater(amount);
          } else {
            setWaterML(w => Math.max(0, w - amount));
          }
          return { ...r, completed: nextCompleted };
        }
        return r;
      })
    );
  };

  // Log Sleep Today
  const handleUpdateSleep = (hours: number, quality: number, consistency: string, interruptions: string) => {
    setSleepLog(prev => ({
      ...prev,
      duration: hours,
      quality,
      consistency,
      interruptions,
      isLoggedToday: true,
      bedtimeLogged: "10:30 PM",
      wakeTimeLogged: hours === 8 ? "06:30 AM" : hours === 7 ? "05:30 AM" : "04:30 AM"
    }));

    setFitCoins(c => c + 25);
    onEarnXP(30);
    triggerAlert("Sleep schedule details updated successfully! Adherence score refreshed.", "success");
  };

  // AI Lifestyle Coach Recommendations Generator (Calculated based on misses)
  const [aiTip, setAiTip] = useState<{ message: string; focus: string; penaltyMsg?: string }>({
    message: "Hydration matches optimal thermoregulation baselines. Your sleep rhythm is consistent. Maintain clean proteins at Dinner.",
    focus: "Protein intake efficiency"
  });
  const [isAiCoachLoading, setIsAiCoachLoading] = useState(false);

  const fetchAiLifestyleSuggestions = async () => {
    setIsAiCoachLoading(true);
    try {
      const response = await fetch("/api/gemini/nutrition", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal: "Evaluate daily metabolic timings and misses",
          dietType: "High Protein",
          allergies: `Current score profiles: Nutrition ${nutritionScore}%, Hydration ${hydrationScore}%, Sleep ${sleepScore}%`,
          targetCalories: 2300,
          weight: userWeight,
          height: userHeight,
        })
      });
      const data = await response.json();
      if (response.ok && data.hydrationTips) {
        setAiTip({
          message: data.hydrationTips,
          focus: "Custom AI Chronobiology insights"
        });
      } else {
        throw new Error();
      }
    } catch {
      let msg = "All systems reporting green. Your baseline cellular metrics are highly aligned.";
      let focus = "Optimal Maintenance";
      if (nutritionScore < 80) {
        msg = "You have skipped some meal schedules today. Skips alter metabolic pacing and trigger evening energy crashes. Try cooking pre-portioned containers for Lunch or Dinner.";
        focus = "Meal Timing Consistency";
      } else if (hydrationScore < 80) {
        msg = `Logged ${waterML}mL. Your target is ${calculatedWaterGoal}mL. Dehydration limits joint cushioning and slows down muscle recovery by up to 15%. Take 500mL now.`;
        focus = "Cellular Osmolarity";
      } else if (sleepScore < 80) {
        msg = "Rest duration is low. Rapid-eye movement (REM) cycles are concentrated in the final 2 hours of an 8-hour sleep. Limit stimulants after 3:00 PM.";
        focus = "Sleep Hygiene & REM Cycles";
      }
      setAiTip({ message: msg, focus });
    } finally {
      setIsAiCoachLoading(false);
    }
  };

  useEffect(() => {
    fetchAiLifestyleSuggestions();
  }, [meals, waterML, sleepLog]);

  return (
    <div className="bg-[#1E293B] border-[1.5px] border-slate-700/50 rounded-[24px] p-6 lg:p-8 shadow-xl space-y-8 relative">
      
      {/* Toast Alert Notifications */}
      <AnimatePresence>
        {notificationMsg && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`absolute top-4 left-6 right-6 z-20 p-4 rounded-[16px] border text-xs font-mono flex items-center gap-3 shadow-2xl ${
              notificationMsg.type === "badge"
                ? "bg-purple-950/95 border-purple-500/50 text-purple-200"
                : notificationMsg.type === "coin"
                ? "bg-amber-950/95 border-amber-500/50 text-amber-200"
                : "bg-emerald-950/95 border-emerald-500/50 text-emerald-200"
            }`}
          >
            {notificationMsg.type === "badge" ? (
              <Award className="w-5 h-5 text-purple-400 animate-bounce" />
            ) : notificationMsg.type === "coin" ? (
              <Coins className="w-5 h-5 text-amber-400" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            )}
            <div className="flex-1">
              <span className="font-bold uppercase block text-[9.5px] opacity-75">
                {notificationMsg.type === "badge" ? "NEW ACHIEVEMENT UNLOCKED" : "LIFESTYLE EVENT"}
              </span>
              <p className="mt-0.5">{notificationMsg.text}</p>
            </div>
            <button 
              onClick={() => setNotificationMsg(null)}
              className="text-white/40 hover:text-white font-sans text-xs ml-2"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Banner */}
      <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between border-b border-slate-700/40 pb-5 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-primary/10 text-primary border border-primary/20 rounded-[8px]">
              <Compass className="w-5 h-5 text-[#06B6D4]" />
            </span>
            <h2 className="text-xl font-display font-black text-white tracking-tight uppercase">
              Lifestyle & Chronobiology Command Center
            </h2>
          </div>
          <p className="text-[11px] text-text-secondary font-mono uppercase tracking-wider mt-1.5">
            AI meal timing, progressive hydration scheduling & circadian sleep adherence optimizer
          </p>
        </div>

        {/* Currency & Rewards Header Inventory */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 bg-[#0F172A] border border-slate-700/60 px-3 py-1.5 rounded-[12px] font-mono text-[10.5px]">
            <Coins className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-text-muted">Coins:</span>
            <span className="text-white font-bold">{fitCoins}</span>
          </div>

          <div className="flex items-center gap-1.5 bg-[#0F172A] border border-slate-700/60 px-3 py-1.5 rounded-[12px] font-mono text-[10.5px]">
            <Award className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
            <span className="text-text-muted">Badges:</span>
            <span className="text-white font-bold">{earnedBadges.length} Earned</span>
          </div>
        </div>
      </div>

      {/* Tab Navigation Switches */}
      <div className="flex flex-wrap items-center gap-2 bg-[#0F172A]/50 p-1.5 rounded-[16px] border border-slate-700/40">
        {[
          { id: "dashboard", label: "Overview Widgets", icon: Sliders },
          { id: "meals", label: "Meal Timings", icon: Coffee },
          { id: "smart-plate", label: "Smart Plate AI", icon: Camera },
          { id: "hydration", label: "Hydration Grid", icon: Droplets },
          { id: "sleep", label: "Circadian Sleep", icon: Moon },
          { id: "coach", label: "AI Lifestyle Suggestions", icon: Sparkles }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-[12px] text-xs font-mono uppercase font-bold tracking-wider transition-all duration-200 cursor-pointer ${
                isActive
                  ? "bg-primary text-white shadow-md border border-primary/20"
                  : "text-text-muted hover:text-white hover:bg-slate-800/40"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* RENDER ACTIVE TAB VIEW */}
      <AnimatePresence mode="wait">
        
        {/* TAB 1: OVERVIEW WIDGETS (DASHBOARD COMMAND CENTER) */}
        {activeTab === "dashboard" && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-8"
          >
            {/* Scorecard Summary Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Scorecard 1: Nutrition Score */}
              <div className="bg-[#0F172A]/60 border border-slate-700/40 rounded-[20px] p-5 flex items-center justify-between relative overflow-hidden group">
                <div className="absolute -right-3 -bottom-3 text-emerald-500/5 group-hover:scale-110 transition-transform duration-300">
                  <Coffee className="w-24 h-24" />
                </div>
                <div>
                  <span className="font-mono text-[9px] text-text-muted uppercase tracking-widest font-bold">Nutrition Adherence</span>
                  <h3 className="text-3xl font-display font-black text-white mt-1">{nutritionScore}%</h3>
                  <p className="text-[10px] text-emerald-400 font-mono mt-1 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {loggedMealsCount} of {totalMealsCount} meals logged
                  </p>
                </div>
                <div className="w-14 h-14 rounded-full border-4 border-slate-800 flex items-center justify-center font-mono font-black text-xs text-emerald-400 bg-emerald-950/20">
                  {loggedMealsCount}/5
                </div>
              </div>

              {/* Scorecard 2: Hydration Score */}
              <div className="bg-[#0F172A]/60 border border-slate-700/40 rounded-[20px] p-5 flex items-center justify-between relative overflow-hidden group">
                <div className="absolute -right-3 -bottom-3 text-[#06B6D4]/5 group-hover:scale-110 transition-transform duration-300">
                  <Droplets className="w-24 h-24" />
                </div>
                <div>
                  <span className="font-mono text-[9px] text-text-muted uppercase tracking-widest font-bold">Hydration Adherence</span>
                  <h3 className="text-3xl font-display font-black text-white mt-1">{hydrationScore}%</h3>
                  <p className="text-[10px] text-[#06B6D4] font-mono mt-1 flex items-center gap-1">
                    <Droplets className="w-3.5 h-3.5 text-[#06B6D4]" />
                    {waterML} mL logged today
                  </p>
                </div>
                <div className="w-14 h-14 rounded-full border-4 border-slate-800 flex items-center justify-center font-mono font-black text-[10px] text-[#06B6D4] bg-teal-950/20">
                  {Math.round(hydrationPct)}%
                </div>
              </div>

              {/* Scorecard 3: Sleep Score */}
              <div className="bg-[#0F172A]/60 border border-slate-700/40 rounded-[20px] p-5 flex items-center justify-between relative overflow-hidden group">
                <div className="absolute -right-3 -bottom-3 text-purple-500/5 group-hover:scale-110 transition-transform duration-300">
                  <Moon className="w-24 h-24" />
                </div>
                <div>
                  <span className="font-mono text-[9px] text-text-muted uppercase tracking-widest font-bold">Circadian Sleep Score</span>
                  <h3 className="text-3xl font-display font-black text-white mt-1">{sleepScore}%</h3>
                  <p className="text-[10px] text-purple-400 font-mono mt-1 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {sleepLog.duration} hrs Sleep duration
                  </p>
                </div>
                <div className="w-14 h-14 rounded-full border-4 border-slate-800 flex items-center justify-center font-mono font-black text-xs text-purple-400 bg-purple-950/20">
                  {sleepLog.quality}★
                </div>
              </div>

            </div>

            {/* Dashboard Widgets Bento Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
              
              {/* Widget Block 1: Meal Timing Status Indicator (xl:col-span-5) */}
              <div className="xl:col-span-5 bg-[#0F172A]/40 border border-slate-700/30 rounded-[20px] p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-700/30 pb-3 mb-1">
                  <h4 className="font-display font-black text-xs uppercase text-white tracking-widest flex items-center gap-1.5">
                    <Coffee className="w-4 h-4 text-emerald-400" />
                    Meal Timing Status
                  </h4>
                  <span className="text-[9px] font-mono text-emerald-400 bg-emerald-950/30 px-2 py-0.5 rounded-[6px] border border-emerald-900/40">
                    {loggedMealsCount}/5 Completed
                  </span>
                </div>

                <div className="space-y-3">
                  {mealKeys.map((key) => {
                    const meal = meals[key];
                    return (
                      <div 
                        key={meal.id}
                        className={`p-3 rounded-[12px] border transition-all flex items-center justify-between ${
                          meal.logged 
                            ? "bg-emerald-950/10 border-emerald-900/30 text-emerald-200" 
                            : "bg-slate-800/40 border-slate-700/30 text-text-secondary"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-[8px] ${meal.logged ? "bg-emerald-500/10 text-emerald-400" : "bg-slate-700/50 text-text-muted"}`}>
                            {meal.type.includes("Snack") ? <Apple className="w-3.5 h-3.5" /> : <Coffee className="w-3.5 h-3.5" />}
                          </div>
                          <div>
                            <span className="text-xs font-bold block">{meal.type}</span>
                            <span className="text-[9.5px] font-mono text-text-muted">Recommended: {meal.recommendedTime}</span>
                          </div>
                        </div>

                        <div className="text-right">
                          {meal.logged ? (
                            <>
                              <span className="text-[11px] font-mono font-bold block text-emerald-400">Logged at {meal.timeLogged}</span>
                              <span className="text-[9px] text-text-muted">{meal.calories} kcal | {meal.protein}g Protein</span>
                            </>
                          ) : (
                            <button
                              onClick={() => logMealItem(key)}
                              className="px-3 py-1 bg-slate-700 hover:bg-emerald-600 hover:text-white transition-all text-white font-mono text-[9px] font-bold uppercase rounded-[6px] cursor-pointer"
                            >
                              LOG MEAL
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Widget Block 2: Hydration & Hourly Alarms (xl:col-span-4) */}
              <div className="xl:col-span-4 bg-[#0F172A]/40 border border-slate-700/30 rounded-[20px] p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-700/30 pb-3 mb-1">
                  <h4 className="font-display font-black text-xs uppercase text-white tracking-widest flex items-center gap-1.5">
                    <Droplets className="w-4 h-4 text-[#06B6D4]" />
                    Water Progress
                  </h4>
                  <span className="font-mono text-[9px] text-[#06B6D4] bg-teal-950/30 px-2.5 py-0.5 rounded-[6px] border border-teal-900/30">
                    Remaining: {Math.max(0, calculatedWaterGoal - waterML)} mL
                  </span>
                </div>

                {/* Progress Circle & Text */}
                <div className="flex items-center gap-4 py-1">
                  <div className="w-20 h-20 bg-slate-900 border border-slate-800 rounded-full relative overflow-hidden shrink-0 flex items-center justify-center">
                    <div 
                      className="absolute bottom-0 left-0 w-full bg-[#06B6D4]/40 transition-all duration-500"
                      style={{ height: `${Math.min(100, hydrationPct)}%` }}
                    ></div>
                    <span className="font-mono text-xs font-black text-white relative z-10">{Math.round(hydrationPct)}%</span>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-text-muted uppercase tracking-wider block">Cellular hydration status</span>
                    <h5 className="text-sm font-bold text-white">{waterML} mL of {calculatedWaterGoal} mL</h5>
                    <p className="text-[9.5px] text-text-secondary leading-relaxed font-sans">
                      Target derived using Weight: {userWeight}kg, {weather} climate, and {trainingLoad} Training loads.
                    </p>
                  </div>
                </div>

                {/* Interactive glass additions */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => handleLogWater(250)}
                    className="py-2.5 bg-[#0F172A] hover:bg-slate-800 border border-slate-700/50 font-mono text-[9.5px] font-bold uppercase text-white rounded-[10px] cursor-pointer transition-all"
                  >
                    +250 mL Glass
                  </button>
                  <button
                    onClick={() => handleLogWater(500)}
                    className="py-2.5 bg-[#0F172A] hover:bg-slate-800 border border-slate-700/50 font-mono text-[9.5px] font-bold uppercase text-white rounded-[10px] cursor-pointer transition-all"
                  >
                    +500 mL Bottle
                  </button>
                </div>
              </div>

              {/* Widget Block 3: Sleep Adherence & Reminders (xl:col-span-3) */}
              <div className="xl:col-span-3 bg-[#0F172A]/40 border border-slate-700/30 rounded-[20px] p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-700/30 pb-3 mb-1">
                  <h4 className="font-display font-black text-xs uppercase text-white tracking-widest flex items-center gap-1.5">
                    <Moon className="w-4 h-4 text-purple-400" />
                    Sleep Duration
                  </h4>
                  <span className="text-[9px] font-mono text-purple-400 bg-purple-950/30 px-2 py-0.5 rounded-[6px] border border-purple-900/40">
                    Quality {sleepLog.quality}/5★
                  </span>
                </div>

                {/* Simulated Bedtime/Wake Indicators */}
                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="bg-[#0F172A] p-2.5 rounded-[12px] border border-slate-800">
                    <span className="text-[8px] font-mono text-text-muted uppercase block">Sleep Time</span>
                    <span className="text-xs font-bold text-purple-300 block mt-1">{sleepLog.bedtimeLogged}</span>
                    <span className="text-[8px] text-text-secondary block mt-0.5 font-mono">Rec: {sleepLog.bedtimeRecommended}</span>
                  </div>

                  <div className="bg-[#0F172A] p-2.5 rounded-[12px] border border-slate-800">
                    <span className="text-[8px] font-mono text-text-muted uppercase block">Wake Time</span>
                    <span className="text-xs font-bold text-purple-300 block mt-1">{sleepLog.wakeTimeLogged}</span>
                    <span className="text-[8px] text-text-secondary block mt-0.5 font-mono">Rec: {sleepLog.wakeTimeRecommended}</span>
                  </div>
                </div>

                {/* Sleep Quality Progress */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex justify-between items-baseline text-[10px]">
                    <span className="font-mono uppercase text-text-muted">Circadian Consistency</span>
                    <span className="font-mono text-purple-300 font-bold">{sleepLog.consistency}</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-purple-500 h-full transition-all"
                      style={{ width: sleepLog.consistency === "Consistent" ? "100%" : "50%" }}
                    ></div>
                  </div>
                </div>

                {/* Interactive Alarms box */}
                <div className="bg-[#050B14] p-3 rounded-[12px] border border-slate-800/80 text-[10px] font-mono space-y-1 text-[#94A3B8]">
                  <span className="text-white font-bold block text-[9px] uppercase tracking-wider mb-1">Active Smart Alarms</span>
                  <div className="flex justify-between">
                    <span>⏰ 06:15 AM Wake</span>
                    <span className="text-[#06B6D4] font-bold">Enabled</span>
                  </div>
                  <div className="flex justify-between">
                    <span>💡 09:30 PM Wind-down</span>
                    <span className="text-purple-400 font-bold">Smart-Remind</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Daily Reminders Checklist & Analytics Trends Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 font-mono text-xs">
              
              {/* Left Box: Active Push Alarms Checklist Simulator */}
              <div className="bg-[#0F172A]/40 border border-slate-700/30 p-5 rounded-[24px] space-y-4">
                <div className="flex items-center justify-between border-b border-slate-700/30 pb-3 mb-1">
                  <h4 className="font-display font-black text-xs uppercase text-white tracking-widest flex items-center gap-1.5">
                    <Bell className="w-4 h-4 text-primary" />
                    Hydration Alarms Reminder Gate
                  </h4>
                  <span className="text-[9px] font-mono text-primary bg-primary/10 px-2 py-0.5 rounded-[6px] border border-primary/20">
                    Check off to auto-drink
                  </span>
                </div>

                <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1 no-scrollbar">
                  {waterReminders.map((rem) => (
                    <div
                      key={rem.id}
                      onClick={() => toggleWaterReminderCheck(rem.id, rem.amount)}
                      className={`p-3 rounded-[12px] border flex items-center justify-between cursor-pointer transition-all ${
                        rem.completed
                          ? "bg-emerald-950/10 border-emerald-500/20 text-emerald-300"
                          : "bg-slate-800/40 border-slate-700/30 text-text-secondary hover:border-slate-600"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={rem.completed}
                          readOnly
                          className="accent-primary w-4 h-4"
                        />
                        <div>
                          <span className="font-bold text-white block text-[11px]">{rem.time} — {rem.title}</span>
                          <span className="text-[9px] text-text-muted">Serves +{rem.amount} mL directly into tracker</span>
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 rounded-[4px] text-[9.5px] font-bold ${rem.completed ? "bg-emerald-500/15 text-emerald-400" : "bg-slate-700 text-text-muted"}`}>
                        +{rem.amount} mL
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Box: Weekly Trends & Monthly Analytics Mock Visuals */}
              <div className="bg-[#0F172A]/40 border border-slate-700/30 p-5 rounded-[24px] space-y-4">
                <div className="flex items-center justify-between border-b border-slate-700/30 pb-3 mb-1">
                  <h4 className="font-display font-black text-xs uppercase text-white tracking-widest flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-purple-400" />
                    Progress Analytics Logs
                  </h4>
                  <span className="text-[9px] font-mono text-purple-400">July 2026</span>
                </div>

                {/* Simulated Weekly graph lines */}
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] text-text-muted">
                      <span>AVERAGE DAILY NUTRITION ADHERENCE</span>
                      <span className="text-white font-bold">92%</span>
                    </div>
                    <div className="h-4 bg-slate-900 border border-slate-800/60 rounded-[8px] overflow-hidden flex">
                      <div className="h-full bg-emerald-500" style={{ width: "92%" }}></div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] text-text-muted">
                      <span>HYDRATION COMPLIANCE LEVEL</span>
                      <span className="text-white font-bold">85%</span>
                    </div>
                    <div className="h-4 bg-slate-900 border border-slate-800/60 rounded-[8px] overflow-hidden flex">
                      <div className="h-full bg-[#06B6D4]" style={{ width: "85%" }}></div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] text-text-muted">
                      <span>CIRCADIAN SLEEP CONSISTENCY RATE</span>
                      <span className="text-white font-bold">96%</span>
                    </div>
                    <div className="h-4 bg-slate-900 border border-slate-800/60 rounded-[8px] overflow-hidden flex">
                      <div className="h-full bg-purple-500" style={{ width: "96%" }}></div>
                    </div>
                  </div>
                </div>

                <div className="bg-[#050B14] p-3 border border-slate-800 rounded-[12px] text-[9.5px] leading-relaxed text-[#CBD5E1]">
                  <strong>System Audit:</strong> Your 30-day chronological average matches the <strong>"Elite Circadian"</strong> status level. Continue checking off scheduled windows to lock down active streak awards!
                </div>
              </div>

            </div>

          </motion.div>
        )}

        {/* TAB 2: MEALS & TIMING LOGGER */}
        {activeTab === "meals" && (
          <motion.div
            key="meals"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="bg-[#0F172A]/40 border border-slate-700/30 p-5 rounded-[24px] space-y-4">
              <div className="flex justify-between items-center border-b border-slate-700/30 pb-3 mb-2">
                <div>
                  <h3 className="font-display font-black text-sm uppercase text-white tracking-widest">Logged Meals Registry</h3>
                  <p className="text-[10px] font-mono text-text-muted uppercase mt-0.5">Maintain consistent thermodynamic intervals</p>
                </div>
                <div className="bg-[#0F172A] border border-slate-800 px-3 py-1.5 rounded-[10px] text-xs font-mono text-right">
                  <span className="text-[9px] text-text-muted block">Logged Energy</span>
                  <span className="font-bold text-white">
                    {mealKeys.reduce((sum, key) => sum + meals[key].calories, 0)} kcal
                  </span>
                </div>
              </div>

              {/* Grid layout of all meals */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 font-mono text-xs">
                {mealKeys.map((key) => {
                  const meal = meals[key];
                  return (
                    <div
                      key={meal.id}
                      className="bg-[#0F172A]/60 border border-slate-700/40 rounded-[20px] p-5 space-y-4"
                    >
                      <div className="flex justify-between items-start border-b border-slate-800 pb-2.5">
                        <div>
                          <span className="text-[10px] text-primary uppercase font-black tracking-widest">{meal.type}</span>
                          <h4 className="text-sm font-display font-black text-white mt-0.5">{meal.logged ? meal.items.join(", ") : "Not Logged"}</h4>
                        </div>
                        <span className="text-[9px] text-text-muted font-mono uppercase bg-slate-800 px-2.5 py-0.5 rounded-[6px]">
                          Target: {meal.recommendedTime}
                        </span>
                      </div>

                      {meal.logged ? (
                        <div className="space-y-3">
                          <div className="grid grid-cols-4 gap-2 text-center text-[10px]">
                            <div className="bg-slate-900/60 p-1.5 rounded-[8px] border border-slate-800">
                              <span className="text-text-muted block font-bold">Kcal</span>
                              <span className="text-white block mt-0.5 font-bold">{meal.calories}</span>
                            </div>
                            <div className="bg-slate-900/60 p-1.5 rounded-[8px] border border-slate-800">
                              <span className="text-text-muted block font-bold">Protein</span>
                              <span className="text-[#06B6D4] block mt-0.5 font-bold">{meal.protein}g</span>
                            </div>
                            <div className="bg-slate-900/60 p-1.5 rounded-[8px] border border-slate-800">
                              <span className="text-text-muted block font-bold">Carbs</span>
                              <span className="text-white block mt-0.5 font-bold">{meal.carbs}g</span>
                            </div>
                            <div className="bg-slate-900/60 p-1.5 rounded-[8px] border border-slate-800">
                              <span className="text-text-muted block font-bold">Fats</span>
                              <span className="text-amber-400 block mt-0.5 font-bold">{meal.fats}g</span>
                            </div>
                          </div>

                          {/* Extra components listed in PRD */}
                          <div className="space-y-1.5 text-[9.5px] text-[#CBD5E1]">
                            {meal.fiber ? (
                              <div className="flex justify-between">
                                <span className="text-text-muted">Fiber:</span>
                                <span className="text-white">{meal.fiber} g</span>
                              </div>
                            ) : null}
                            {meal.waterIntake ? (
                              <div className="flex justify-between">
                                <span className="text-text-muted">Water Intake:</span>
                                <span className="text-white">{meal.waterIntake} mL</span>
                              </div>
                            ) : null}
                            {meal.vegetables && (
                              <div className="flex justify-between">
                                <span className="text-text-muted">Vegetables Logged:</span>
                                <span className="text-white">{meal.vegetables}</span>
                              </div>
                            )}
                            {meal.healthyFats && (
                              <div className="flex justify-between">
                                <span className="text-text-muted">Healthy Fats:</span>
                                <span className="text-white">{meal.healthyFats}</span>
                              </div>
                            )}
                          </div>

                          <button
                            onClick={() => removeMealLog(key)}
                            className="w-full mt-2 py-2 border border-red-900/40 text-red-400 hover:bg-red-950/20 transition-all font-mono text-[9px] uppercase tracking-wider rounded-[8px] cursor-pointer"
                          >
                            Delete Log
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <p className="text-[10px] text-text-secondary leading-relaxed">
                            Recommended meals contain exact structural macronutrients needed for muscle retention.
                          </p>
                          
                          {/* Quick preset list */}
                          {FOOD_PRESETS[key] ? (
                            <div className="bg-slate-900/40 p-2.5 rounded-[12px] border border-slate-800 text-[10px] space-y-1">
                              <div className="flex justify-between text-white font-bold">
                                <span>Recommended Preset:</span>
                                <span className="text-primary">{FOOD_PRESETS[key].calories} kcal</span>
                              </div>
                              <p className="text-text-secondary truncate">{FOOD_PRESETS[key].items.join(" + ")}</p>
                            </div>
                          ) : null}

                          <button
                            onClick={() => logMealItem(key)}
                            className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-mono text-[10px] font-bold uppercase tracking-wider rounded-[10px] cursor-pointer transition-all hover:opacity-90 flex items-center justify-center gap-1.5"
                          >
                            <Plus className="w-4 h-4" />
                            Log Recommended Preset
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 2.5: SMART PLATE AI SCANNER */}
        {activeTab === "smart-plate" && (
          <motion.div
            key="smart-plate"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <SmartPlateScanner
              onLogMeal={handleSmartPlateLog}
              mealKeys={mealKeys}
            />
          </motion.div>
        )}

        {/* TAB 3: WATER HYDRATION GRID */}
        {activeTab === "hydration" && (
          <motion.div
            key="hydration"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="bg-[#0F172A]/40 border border-slate-700/30 p-5 rounded-[24px] space-y-6">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-700/30 pb-4 gap-2">
                <div>
                  <h3 className="font-display font-black text-sm uppercase text-white tracking-widest">Water Intake Schedule</h3>
                  <p className="text-[10px] font-mono text-text-muted uppercase mt-0.5">Calculated dynamic cellular targets</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1.5 bg-[#0F172A] border border-slate-800 px-3 py-1 rounded-[10px] text-xs font-mono">
                    <span className="text-text-muted">Goal:</span>
                    <span className="font-bold text-[#06B6D4]">{calculatedWaterGoal} mL</span>
                  </div>
                </div>
              </div>

              {/* Climate and Training modifiers */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
                
                <div className="bg-[#0F172A] p-4 rounded-[16px] border border-slate-800 space-y-2">
                  <span className="text-[9px] text-text-muted block uppercase tracking-wider font-bold">Climate Zone</span>
                  <div className="flex gap-2">
                    {["Mild", "Hot", "Cold"].map((climate) => (
                      <button
                        key={climate}
                        onClick={() => setWeather(climate as any)}
                        className={`flex-1 py-1.5 rounded-[8px] font-bold text-[10px] cursor-pointer border ${
                          weather === climate 
                            ? "bg-[#06B6D4]/10 border-[#06B6D4] text-[#06B6D4]" 
                            : "bg-slate-800/40 border-slate-700/50 text-text-muted"
                        }`}
                      >
                        {climate}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-[#0F172A] p-4 rounded-[16px] border border-slate-800 space-y-2">
                  <span className="text-[9px] text-text-muted block uppercase tracking-wider font-bold">Daily Athletic Training Load</span>
                  <div className="flex gap-2">
                    {["Light", "Moderate", "Heavy"].map((load) => (
                      <button
                        key={load}
                        onClick={() => setTrainingLoad(load as any)}
                        className={`flex-1 py-1.5 rounded-[8px] font-bold text-[10px] cursor-pointer border ${
                          trainingLoad === load 
                            ? "bg-primary/10 border-primary text-primary" 
                            : "bg-slate-800/40 border-slate-700/50 text-text-muted"
                        }`}
                      >
                        {load}
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              {/* Water Cylinder Tracker and alarm list side by side */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                <div className="lg:col-span-4 flex flex-col items-center justify-center p-6 bg-[#0F172A] rounded-[20px] border border-slate-800">
                  <div className="w-24 h-48 bg-slate-900 border-2 border-slate-800 rounded-[12px] relative overflow-hidden flex items-end">
                    <div 
                      className="w-full bg-gradient-to-t from-[#0284C7] to-[#06B6D4] transition-all duration-700 relative flex items-center justify-center"
                      style={{ height: `${Math.min(100, hydrationPct)}%` }}
                    >
                      <span className="absolute text-sm font-mono font-black text-white bottom-3">{Math.round(hydrationPct)}%</span>
                    </div>
                  </div>
                  <h4 className="text-sm font-bold text-white mt-4">{waterML} mL logged</h4>
                  <p className="text-[10px] font-mono text-text-muted uppercase tracking-widest mt-1">Goal target: {calculatedWaterGoal} mL</p>
                </div>

                <div className="lg:col-span-8 space-y-4">
                  <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2">Hourly Reminders & Schedules</h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[220px] overflow-y-auto pr-2 no-scrollbar font-mono text-xs">
                    {waterReminders.map((rem) => (
                      <div
                        key={rem.id}
                        onClick={() => toggleWaterReminderCheck(rem.id, rem.amount)}
                        className={`p-3 rounded-[12px] border flex items-center justify-between cursor-pointer transition-all ${
                          rem.completed
                            ? "bg-emerald-950/10 border-emerald-500/20 text-emerald-300"
                            : "bg-slate-800/40 border-slate-700/30 text-text-secondary hover:border-slate-600"
                        }`}
                      >
                        <div>
                          <span className="font-bold text-white block text-[11px]">{rem.time}</span>
                          <span className="text-[9.5px] text-text-muted truncate block max-w-[150px]">{rem.title}</span>
                        </div>
                        <span className={`px-2 py-0.5 rounded-[4px] text-[10px] font-black ${rem.completed ? "bg-emerald-500/10 text-emerald-400" : "bg-slate-700 text-text-muted"}`}>
                          {rem.amount} mL
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>
          </motion.div>
        )}

        {/* TAB 4: SLEEP CIRCADIAN MANAGER */}
        {activeTab === "sleep" && (
          <motion.div
            key="sleep"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="bg-[#0F172A]/40 border border-slate-700/30 p-5 rounded-[24px] space-y-6">
              
              <div className="border-b border-slate-700/30 pb-4">
                <h3 className="font-display font-black text-sm uppercase text-white tracking-widest flex items-center gap-1.5">
                  <Moon className="w-4 h-4 text-purple-400" />
                  Sleep Chronobiology Tracker
                </h3>
                <p className="text-[10px] font-mono text-text-muted uppercase mt-0.5">Optimize slow-wave muscle synthesis cycles</p>
              </div>

              {/* Log entry form details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono text-xs">
                
                <div className="bg-[#0F172A] p-5 rounded-[20px] border border-slate-800 space-y-4">
                  <h4 className="text-white font-bold border-b border-slate-800 pb-2">Log Daily Sleep Parameters</h4>
                  
                  <div className="space-y-3">
                    <div>
                      <label className="text-text-muted block text-[9.5px] font-bold uppercase mb-1">Duration of Sleep (Hours)</label>
                      <input
                        type="range"
                        min="3.0"
                        max="12.0"
                        step="0.5"
                        value={sleepLog.duration}
                        onChange={(e) => handleUpdateSleep(parseFloat(e.target.value), sleepLog.quality, sleepLog.consistency, sleepLog.interruptions)}
                        className="w-full accent-purple-500 h-1 bg-slate-800 rounded-lg cursor-pointer"
                      />
                      <span className="text-xs font-bold text-white block text-right mt-1">{sleepLog.duration} Hours</span>
                    </div>

                    <div>
                      <label className="text-text-muted block text-[9.5px] font-bold uppercase mb-1">Sleep Quality Rating</label>
                      <div className="flex gap-1.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            onClick={() => handleUpdateSleep(sleepLog.duration, star, sleepLog.consistency, sleepLog.interruptions)}
                            className={`p-1 text-base cursor-pointer ${star <= sleepLog.quality ? "text-amber-400 animate-pulse" : "text-slate-600"}`}
                          >
                            ★
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-text-muted block text-[9.5px] font-bold uppercase mb-1">Schedule Consistency</label>
                      <div className="flex gap-2">
                        {["Consistent", "Irregular"].map((opt) => (
                          <button
                            key={opt}
                            onClick={() => handleUpdateSleep(sleepLog.duration, sleepLog.quality, opt, sleepLog.interruptions)}
                            className={`flex-1 py-1.5 rounded-[8px] font-bold text-[10px] cursor-pointer border ${
                              sleepLog.consistency === opt
                                ? "bg-purple-950/20 border-purple-500 text-purple-300"
                                : "bg-slate-800/40 border-slate-700/50 text-text-muted"
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-text-muted block text-[9.5px] font-bold uppercase mb-1">Sleep Interruptions</label>
                      <div className="flex gap-2">
                        {["None", "1 time", "2+ times"].map((opt) => (
                          <button
                            key={opt}
                            onClick={() => handleUpdateSleep(sleepLog.duration, sleepLog.quality, sleepLog.consistency, opt)}
                            className={`flex-1 py-1.5 rounded-[8px] font-bold text-[10px] cursor-pointer border ${
                              sleepLog.interruptions === opt
                                ? "bg-purple-950/20 border-purple-500 text-purple-300"
                                : "bg-slate-800/40 border-slate-700/50 text-text-muted"
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>

                  </div>
                </div>

                <div className="bg-[#0F172A] p-5 rounded-[20px] border border-slate-800 space-y-4 flex flex-col justify-between">
                  <div className="space-y-4">
                    <h4 className="text-white font-bold border-b border-slate-800 pb-2">Sleep Adherence Status</h4>
                    
                    <div className="space-y-2">
                      <span className="text-[10px] text-text-muted block uppercase tracking-widest">Active Sleep Score</span>
                      <h3 className="text-3xl font-display font-black text-white">{sleepScore}% Adherence</h3>
                      <p className="text-[10px] text-text-secondary leading-normal">
                        Sleep score calculated based on 8+ hour thresholds and Schedule consistency parameters.
                      </p>
                    </div>

                    {/* Progress indicators */}
                    <div className="space-y-3 pt-2">
                      <div className="flex justify-between items-baseline text-[10.5px]">
                        <span>Sleep quality index:</span>
                        <span className="text-amber-400 font-bold">{sleepLog.quality}/5 (Excellent)</span>
                      </div>
                      <div className="flex justify-between items-baseline text-[10.5px]">
                        <span>Slow-Wave physical recovery:</span>
                        <span className="text-emerald-400 font-bold">100% active</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#050B14] p-3 border border-slate-800 rounded-[12px] text-[10px] text-[#94A3B8] leading-relaxed">
                    <strong>Circadian Tip:</strong> Maintaining an identical wake-up hour (within 20 minutes) resets your salivary cortisol baseline, allowing clean natural fat-burning sequences to trigger.
                  </div>
                </div>

              </div>

            </div>
          </motion.div>
        )}

        {/* TAB 5: AI COACH INSIGHTS & STRATEGIES */}
        {activeTab === "coach" && (
          <motion.div
            key="coach"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="bg-[#0F172A]/40 border border-slate-700/30 p-6 rounded-[24px] space-y-6">
              <div className="flex items-center justify-between border-b border-[#1E293B] pb-4 mb-2">
                <div>
                  <h3 className="font-display font-black text-sm uppercase text-white tracking-widest flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#06B6D4] animate-pulse" />
                    Coach Jax Chrono-Analysis
                  </h3>
                  <p className="text-[10px] font-mono text-text-muted uppercase mt-0.5">Custom daily macro, hydration and circadian strategies</p>
                </div>
                <button
                  onClick={fetchAiLifestyleSuggestions}
                  disabled={isAiCoachLoading}
                  className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700/50 rounded-[8px] text-[10px] font-mono font-bold text-[#E2E8F0] uppercase tracking-wider flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3 h-3 ${isAiCoachLoading ? "animate-spin text-[#06B6D4]" : ""}`} />
                  Recalculate AI
                </button>
              </div>

              {/* Recommendations Output Pane */}
              <div className="space-y-5">
                <div className="bg-[#1E293B] border border-slate-700/50 rounded-[20px] p-5 space-y-3">
                  <span className="font-mono text-[9px] uppercase tracking-wider text-[#06B6D4] bg-[#0E2E38]/50 px-2 py-0.5 rounded-[4px] border border-[#0891B2]/30 inline-block">
                    Focus: {aiTip.focus}
                  </span>
                  
                  <p className="text-xs text-[#CBD5E1] leading-relaxed italic">
                    " {aiTip.message} "
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
                  
                  <div className="bg-[#0F172A] p-4 rounded-[16px] border border-slate-800 space-y-2">
                    <h5 className="font-bold text-white uppercase text-[10px] border-b border-slate-800 pb-1">Hydration strategy</h5>
                    <p className="text-[10px] text-text-secondary leading-normal">
                      Sip 400mL at hourly intervals. Culpable cellular fatigue usually stems from pre-clinical water deficit.
                    </p>
                  </div>

                  <div className="bg-[#0F172A] p-4 rounded-[16px] border border-slate-800 space-y-2">
                    <h5 className="font-bold text-white uppercase text-[10px] border-b border-slate-800 pb-1">Timing strategies</h5>
                    <p className="text-[10px] text-text-secondary leading-normal">
                      Fasting windows longer than 14 hours during high athletic workloads increases cellular cortisol and signals tissue cannibalization.
                    </p>
                  </div>

                  <div className="bg-[#0F172A] p-4 rounded-[16px] border border-slate-800 space-y-2">
                    <h5 className="font-bold text-white uppercase text-[10px] border-b border-slate-800 pb-1">Hormone regulation</h5>
                    <p className="text-[10px] text-text-secondary leading-normal">
                      Sleep interruptions block full deep-sleep cycles. Avoid eating dinner less than 2.5 hours before bedtime.
                    </p>
                  </div>

                </div>

              </div>

            </div>
          </motion.div>
        )}

      </AnimatePresence>

    </div>
  );
}

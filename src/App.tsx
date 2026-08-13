import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { UserProfile, Exercise, Challenge, ExerciseComment } from "./types";
import { EXERCISES_DATABASE } from "./data/exercises";
import { auth, db } from "./firebase";
import { signOut } from "firebase/auth";
import { doc, getDoc, collection, query, where, getDocs, setDoc, deleteDoc } from "firebase/firestore";

// Sub components
import MuscleAtlas from "./components/MuscleAtlas";
import AICoach from "./components/AICoach";
import RepCounter from "./components/RepCounter";
import WorkoutSystem from "./components/WorkoutSystem";
import NutritionTracker from "./components/NutritionTracker";
import ChallengesPanel from "./components/ChallengesPanel";
import CommunityFeed from "./components/CommunityFeed";
import RestTimer from "./components/RestTimer";
import ProgressPhotoGallery from "./components/ProgressPhotoGallery";
import MonthlyInteractiveCalendar from "./components/MonthlyInteractiveCalendar";
import AIScoringEngine from "./components/AIScoringEngine";
import DailyLoginStrikeRate from "./components/DailyLoginStrikeRate";
import AuthOnboarding from "./components/AuthOnboarding";

// Recharts components
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";

const MotionLineChart = motion(LineChart as any);

// Icons
import {
  Dumbbell,
  Bot,
  Camera,
  Apple,
  Trophy,
  Users,
  Shield,
  Activity,
  Flame,
  Award,
  Bell,
  Clock,
  X,
  Plus,
  RefreshCw,
  TrendingUp,
  Settings,
  CreditCard,
  UserCheck,
  LogOut,
  Download,
  Check,
  FileText,
  MessageSquare,
  Send,
  Trash2,
  ThumbsUp
} from "lucide-react";

export default function App() {
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<
    "dashboard" | "atlas" | "coach" | "camera" | "workout" | "nutrition" | "challenges" | "community" | "admin"
  >("dashboard");

  // User Profile State
  const [user, setUser] = useState<UserProfile>({
    name: "Kishor S V",
    age: 26,
    weight: 75,
    height: 175,
    gender: "Male",
    fitnessGoal: "Muscle Building",
    fitnessLevel: "Intermediate",
    equipment: "Full Gym",
    daysPerWeek: 4,
    xp: 120,
    level: 3,
    streak: 5,
    waterIntake: 1500,
    waterGoal: 3000,
    caloriesConsumed: 410,
    calorieGoal: 2300,
    proteinGoal: 150,
    carbsGoal: 250,
    fatsGoal: 70,
    weightHistory: [
      { day: "Mon", weight: 76.2 },
      { day: "Tue", weight: 75.9 },
      { day: "Wed", weight: 75.8 },
      { day: "Thu", weight: 75.5 },
      { day: "Fri", weight: 75.6 },
      { day: "Sat", weight: 75.2 },
      { day: "Sun", weight: 75.0 }
    ]
  });

  // Firebase Auth & Onboarding State variables
  const [authCurrentUser, setAuthCurrentUser] = useState<any>(null);
  const [onboardingComplete, setOnboardingComplete] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(true);

  // Monitor Auth state changes
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
      if (firebaseUser) {
        setAuthCurrentUser(firebaseUser);
        try {
          const userDocRef = doc(db, "users", firebaseUser.uid);
          const docSnap = await getDoc(userDocRef);
          if (docSnap.exists()) {
            const data = docSnap.data() as UserProfile;
            if (data.onboardingComplete) {
              setUser(data);
              setOnboardingComplete(true);
            } else {
              setOnboardingComplete(false);
            }
          } else {
            setOnboardingComplete(false);
          }
        } catch (e) {
          console.error("Failed loading Firebase User profile, using defaults:", e);
          setOnboardingComplete(false);
        }
      } else {
        setAuthCurrentUser(null);
        setOnboardingComplete(false);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleOnboardingComplete = (completedProfile: UserProfile, uid: string) => {
    setUser(completedProfile);
    setOnboardingComplete(true);
    if (uid === "test_user_jax_2026") {
      setAuthCurrentUser({ uid, email: "guest@ayqenix.fit", displayName: "Jax Guest" });
    }
  };

  // Daily Challenge State
  const [challenges, setChallenges] = useState<Challenge[]>([
    { id: "ch_1", title: "Webcam Squats", description: "Perform 15 squats using the AI Camera Trainer", type: "reps", target: 15, current: 0, unit: "reps", rewardXP: 100, completed: false, category: "Squats" },
    { id: "ch_2", title: "Daily Hydrator", description: "Reach a water intake level of 2500ml", type: "volume", target: 2500, current: 1500, unit: "ml", rewardXP: 50, completed: false, category: "Hydration" },
    { id: "ch_3", title: "Core Endurance", description: "Perform 40 complete sit-ups", type: "reps", target: 40, current: 0, unit: "reps", rewardXP: 80, completed: false, category: "Plank" }
  ]);

  // Selected exercise detail modal state
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  
  // Selected exercise comments state
  const [exerciseComments, setExerciseComments] = useState<ExerciseComment[]>([]);
  const [newCommentText, setNewCommentText] = useState("");
  const [loadingComments, setLoadingComments] = useState(false);

  // Fetch comments when selectedExercise changes
  useEffect(() => {
    if (!selectedExercise) {
      setExerciseComments([]);
      return;
    }

    const fetchComments = async () => {
      setLoadingComments(true);
      try {
        const q = query(
          collection(db, "exerciseComments"),
          where("exerciseId", "==", selectedExercise.id)
        );
        const snap = await getDocs(q);
        const fetched: ExerciseComment[] = [];
        snap.forEach((doc) => {
          fetched.push(doc.data() as ExerciseComment);
        });
        // Sort ranked by upvotesCount descending, then by createdAt recency
        fetched.sort((a, b) => {
          const upvotesA = a.upvotesCount || 0;
          const upvotesB = b.upvotesCount || 0;
          if (upvotesB !== upvotesA) {
            return upvotesB - upvotesA;
          }
          return b.createdAt.localeCompare(a.createdAt);
        });
        setExerciseComments(fetched);
      } catch (e) {
        console.error("Error fetching exercise comments:", e);
      } finally {
        setLoadingComments(false);
      }
    };

    fetchComments();
  }, [selectedExercise]);

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedExercise || !newCommentText.trim()) return;

    const currentUid = auth.currentUser?.uid || "guest_user";
    const currentUserName = user.name || "Ayqenix Athlete";

    const newComment: ExerciseComment = {
      id: "comment_" + Date.now(),
      exerciseId: selectedExercise.id,
      userId: currentUid,
      userName: currentUserName,
      commentText: newCommentText.trim(),
      createdAt: new Date().toISOString(),
      upvotesCount: 0,
      upvotedBy: []
    };

    try {
      await setDoc(doc(db, "exerciseComments", newComment.id), newComment);
      setExerciseComments((prev) => {
        const updated = [newComment, ...prev];
        return [...updated].sort((a, b) => {
          const upvotesA = a.upvotesCount || 0;
          const upvotesB = b.upvotesCount || 0;
          if (upvotesB !== upvotesA) {
            return upvotesB - upvotesA;
          }
          return b.createdAt.localeCompare(a.createdAt);
        });
      });
      setNewCommentText("");
    } catch (e) {
      console.error("Error adding comment to Firestore:", e);
      alert("Failed to submit comment. Please check your connection.");
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!window.confirm("Are you sure you want to delete this comment?")) return;
    try {
      await deleteDoc(doc(db, "exerciseComments", commentId));
      setExerciseComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch (e) {
      console.error("Error deleting comment:", e);
      alert("Failed to delete comment.");
    }
  };

  const handleToggleUpvoteComment = async (commentId: string) => {
    const currentUid = auth.currentUser?.uid || "guest_user";
    
    // Optimistic local state update
    setExerciseComments((prev) => {
      const updated = prev.map((comment) => {
        if (comment.id !== commentId) return comment;
        
        const upvotedByList = comment.upvotedBy || [];
        const isAlreadyUpvoted = upvotedByList.includes(currentUid);
        
        let newUpvotedBy: string[];
        if (isAlreadyUpvoted) {
          newUpvotedBy = upvotedByList.filter((uid) => uid !== currentUid);
        } else {
          newUpvotedBy = [...upvotedByList, currentUid];
        }
        
        return {
          ...comment,
          upvotedBy: newUpvotedBy,
          upvotesCount: newUpvotedBy.length
        };
      });
      
      // Re-sort ranked by upvotesCount first, then createdAt recency
      return [...updated].sort((a, b) => {
        const upvotesA = a.upvotesCount || 0;
        const upvotesB = b.upvotesCount || 0;
        if (upvotesB !== upvotesA) {
          return upvotesB - upvotesA;
        }
        return b.createdAt.localeCompare(a.createdAt);
      });
    });

    // Write to Firestore
    try {
      const commentToUpdate = exerciseComments.find((c) => c.id === commentId);
      if (!commentToUpdate) return;

      const upvotedByList = commentToUpdate.upvotedBy || [];
      const isAlreadyUpvoted = upvotedByList.includes(currentUid);
      let newUpvotedBy: string[];
      if (isAlreadyUpvoted) {
        newUpvotedBy = upvotedByList.filter((uid) => uid !== currentUid);
      } else {
        newUpvotedBy = [...upvotedByList, currentUid];
      }

      await setDoc(
        doc(db, "exerciseComments", commentId),
        {
          upvotedBy: newUpvotedBy,
          upvotesCount: newUpvotedBy.length
        },
        { merge: true }
      );
    } catch (e) {
      console.error("Error toggling upvote in Firestore:", e);
      // Re-fetch comments to restore accurate state on failure
      const q = query(
        collection(db, "exerciseComments"),
        where("exerciseId", "==", selectedExercise?.id || "")
      );
      const snap = await getDocs(q);
      const fetched: ExerciseComment[] = [];
      snap.forEach((doc) => {
        fetched.push(doc.data() as ExerciseComment);
      });
      fetched.sort((a, b) => {
        const upvotesA = a.upvotesCount || 0;
        const upvotesB = b.upvotesCount || 0;
        if (upvotesB !== upvotesA) {
          return upvotesB - upvotesA;
        }
        return b.createdAt.localeCompare(a.createdAt);
      });
      setExerciseComments(fetched);
    }
  };

  // Recharts line chart metric state
  const [chartMetric, setChartMetric] = useState<"burn" | "score" | "weight">("burn");

  // Recharts weekly analytics data (simulates last 7 days metrics)
  const weeklyPerformanceData = [
    { day: "Mon", score: 85, burn: 450, target: 400 },
    { day: "Tue", score: 88, burn: 520, target: 400 },
    { day: "Wed", score: 91, burn: 380, target: 400 },
    { day: "Thu", score: 89, burn: 490, target: 400 },
    { day: "Fri", score: 93, burn: 620, target: 400 },
    { day: "Sat", score: 95, burn: 580, target: 400 },
    { day: "Sun", score: 92, burn: 410, target: 400 }
  ];

  // System Notifications
  const [notifications, setNotifications] = useState<string[]>([
    "Welcome to Ayqenix Fit AI! Let's conquer today's split.",
    "Coach Jax uploaded a new customized High Protein plan.",
    "Webcam calibration approved. Position your device 5-feet away."
  ]);

  // Admin states
  const [adminExercises, setAdminExercises] = useState<Exercise[]>(EXERCISES_DATABASE);
  const [adminNewNotification, setAdminNewNotification] = useState("");
  const [adminNewChallengeTitle, setAdminNewChallengeTitle] = useState("");
  const [adminNewChallengeCategory, setAdminNewChallengeCategory] = useState<"Push-ups" | "Squats" | "Plank" | "Hydration">("Squats");
  const [adminNewChallengeXP, setAdminNewChallengeXP] = useState(100);

  // XP handling and leveling up
  const handleEarnXP = (amount: number) => {
    setUser((prev) => {
      let nextXP = prev.xp + amount;
      let nextLevel = prev.level;
      const xpNeeded = nextLevel * 350;

      if (nextXP >= xpNeeded) {
        nextXP = nextXP - xpNeeded;
        nextLevel += 1;
        // Broadcast custom notification
        setNotifications((prevNotif) => [
          `🏆 LEVEL UP! You reached Elite Level ${nextLevel}! Keep grinding!`,
          ...prevNotif
        ]);
        // Trigger a simple Speech Synthesis congrats
        try {
          if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(`Congratulations, Kishor! You leveled up to level ${nextLevel}!`);
            window.speechSynthesis.speak(utterance);
          }
        } catch (e) {}
      } else if (nextXP < 0) {
        // Safe check for unchecked items
        nextXP = 0;
      }

      return {
        ...prev,
        xp: nextXP,
        level: nextLevel
      };
    });
  };

  const handleCompleteChallenge = (id: string, rewardXP: number) => {
    setChallenges((prev) =>
      prev.map((c) => (c.id === id ? { ...c, completed: true, current: c.target } : c))
    );
    handleEarnXP(rewardXP);
    setNotifications((prevNotif) => [
      `🏅 Challenge Completed! Earned +${rewardXP} XP!`,
      ...prevNotif
    ]);
  };

  // Export Data Report State & Handlers
  const [exportedReport, setExportedReport] = useState<{
    text: string;
    metricLabel: string;
  } | null>(null);
  const [copyFeedback, setCopyFeedback] = useState(false);

  const handleExportData = () => {
    let metricLabel = "";
    let dataLines = "";
    let summaryStats = "";

    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19) + " UTC";

    if (chartMetric === "weight") {
      metricLabel = "Weight Trend (kg)";
      const history = user.weightHistory || [];
      const weights = history.map(h => h.weight).filter(w => typeof w === "number");
      const avgWeight = weights.length ? (weights.reduce((a, b) => a + b, 0) / weights.length).toFixed(1) : "N/A";
      const maxWeight = weights.length ? Math.max(...weights).toFixed(1) : "N/A";
      const minWeight = weights.length ? Math.min(...weights).toFixed(1) : "N/A";

      summaryStats = `Average Weight : ${avgWeight} kg\nMaximum Weight : ${maxWeight} kg\nMinimum Weight : ${minWeight} kg`;
      dataLines = history.map(h => `[${h.day}]: ${h.weight} kg`).join("\n");
    } else {
      const isBurn = chartMetric === "burn";
      metricLabel = isBurn ? "Daily Calorie Burn (kcal)" : "Daily Health Score (points)";
      const values = weeklyPerformanceData.map(d => isBurn ? d.burn : d.score);
      const avgVal = values.length ? (values.reduce((a, b) => a + b, 0) / values.length).toFixed(0) : "N/A";
      const maxVal = values.length ? Math.max(...values) : "N/A";
      const minVal = values.length ? Math.min(...values) : "N/A";

      summaryStats = isBurn 
        ? `Average Burn   : ${avgVal} kcal\nMaximum Burn   : ${maxVal} kcal\nMinimum Burn   : ${minVal} kcal`
        : `Average Score  : ${avgVal} pts\nMaximum Score  : ${maxVal} pts\nMinimum Score  : ${minVal} pts`;
      
      dataLines = weeklyPerformanceData.map(d => 
        isBurn 
          ? `[${d.day}]: ${d.burn} kcal (Target: ${d.target} kcal)` 
          : `[${d.day}]: ${d.score} / 100`
      ).join("\n");
    }

    const textReport = `=========================================
      AYQENIX SYSTEMS TELEMETRY REPORT
=========================================
Timestamp : ${timestamp}
Subject   : ${user.name || "Ayqenix User"}
Profile   : Age ${user.age || "N/A"} | Weight ${user.weight || "N/A"}kg | Height ${user.height || "N/A"}cm
Goal      : ${user.fitnessGoal || "N/A"} (${user.fitnessLevel || "N/A"})
Metric    : ${metricLabel}
Period    : Last 7 Days Performance Snapshot

----------------- SUMMARY -----------------
${summaryStats}

--------------- DAILY DATA ---------------
${dataLines}

=========================================
   END OF REPORT // ENCRYPTED & VERIFIED
=========================================`;

    setExportedReport({ text: textReport, metricLabel });
  };

  const handleDownloadReportFile = () => {
    if (!exportedReport) return;
    const blob = new Blob([exportedReport.text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ayqenix_telemetry_${chartMetric}_2026.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyReportToClipboard = async () => {
    if (!exportedReport) return;
    try {
      await navigator.clipboard.writeText(exportedReport.text);
      setCopyFeedback(true);
      setTimeout(() => setCopyFeedback(false), 2000);
    } catch (e) {
      console.error("Failed to copy report", e);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#020617] text-white flex flex-col items-center justify-center font-mono p-4">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center text-cyan-400 font-bold text-[10px]">AQ</div>
        </div>
        <p className="mt-5 text-xs text-cyan-400 uppercase tracking-[0.2em] font-display font-black animate-pulse">Initializing Ayqenix Systems...</p>
        <span className="text-[9px] text-slate-500 mt-2">Loading Biometric Telemetry Core</span>
      </div>
    );
  }

  if (!onboardingComplete) {
    return (
      <div className="min-h-screen bg-[#020617] bg-gradient-to-b from-bg-dark to-[#020617] text-white flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-display font-black tracking-[0.2em] text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-400">
            AYQENIX FIT AI
          </h1>
          <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-slate-400 mt-2">Autonomous Sports Physiology & Onboarding Portal</p>
        </div>
        <AuthOnboarding 
          onOnboardingComplete={handleOnboardingComplete} 
          onLogoutTrigger={async () => {
            await signOut(auth);
            setAuthCurrentUser(null);
            setOnboardingComplete(false);
          }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-bg-dark to-[#020617] text-white flex flex-col font-sans selection:bg-primary/30 selection:text-[#CBD5E1] pb-12 relative overflow-x-hidden">
      
      {/* Background Animated Watermark Typography & Ambient Color Orbs */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none">
        {/* Full-bleed created font size watermark on background */}
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-full text-center whitespace-nowrap opacity-[0.035] bg-watermark-text font-black tracking-tighter animate-drift">
          AYQENIX FIT AI
        </div>
        <div className="absolute top-[38vh] -left-20 text-left whitespace-nowrap opacity-[0.025] bg-watermark-text font-black tracking-tighter animate-drift" style={{ animationDelay: '-5s' }}>
          ENTERPRISE INTELLIGENCE
        </div>
        <div className="absolute top-[75vh] right-0 text-right whitespace-nowrap opacity-[0.025] bg-watermark-text font-black tracking-tighter animate-drift" style={{ animationDelay: '-10s' }}>
          SPORTS PHYSIOLOGY
        </div>

        {/* Ambient Vibrant Color Orbs */}
        <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] orb-blue blur-3xl opacity-60 animate-float" />
        <div className="absolute top-[30%] right-[-150px] w-[600px] h-[600px] orb-cyan blur-3xl opacity-50 animate-float" style={{ animationDelay: '-2s' }} />
        <div className="absolute top-[65%] left-[-100px] w-[550px] h-[550px] orb-emerald blur-3xl opacity-40 animate-float" style={{ animationDelay: '-4s' }} />
        <div className="absolute bottom-[-100px] right-[10%] w-[500px] h-[500px] orb-purple blur-3xl opacity-50 animate-float" style={{ animationDelay: '-6s' }} />

        {/* High-tech grid mesh overlay */}
        <div 
          className="absolute inset-0 opacity-[0.02]" 
          style={{ 
            backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.8) 1px, transparent 0)`,
            backgroundSize: '32px 32px' 
          }} 
        />
      </div>
      
      {/* 1. Global Navigation Header */}
      <header className="border-b-[1.5px] border-slate-700/50 bg-bg-dark/80 sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo & Product Name */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full border border-primary/30 p-0.5 flex items-center justify-center bg-[#1E293B]">
              <div className="w-full h-full bg-[#0F172A] rounded-full flex items-center justify-center text-primary border border-slate-700/40">
                <Dumbbell className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-display font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
                  AYQENIX <span className="text-white">FIT AI</span>
                </span>
                <span className="text-[9px] font-mono font-bold bg-primary/10 text-primary border border-primary/20 px-1.5 py-0.5 rounded-[6px]">PRO v1.0</span>
              </div>
              <p className="text-[9px] font-mono uppercase tracking-[0.15em] text-text-muted">Train Smarter. Live Stronger. Powered by AI.</p>
            </div>
          </div>

          {/* User Profile Telemetry */}
          <div className="flex items-center gap-4 text-xs font-mono">
            
            {/* Streak Tracker */}
            <div className="flex items-center gap-2 bg-[#1E293B] border-[1.5px] border-slate-700/50 px-3.5 py-1.5 rounded-[12px] shadow-sm">
              <Flame className="w-4 h-4 text-orange-400 shrink-0" />
              <div>
                <span className="text-[8px] text-text-muted block leading-none uppercase tracking-wider">Streak</span>
                <span className="text-white font-bold leading-none">{user.streak} Days</span>
              </div>
            </div>

            {/* Level & XP */}
            <div className="flex items-center gap-2.5 bg-[#1E293B] border-[1.5px] border-slate-700/50 px-3.5 py-1.5 rounded-[12px] shadow-sm">
              <Award className="w-4 h-4 text-primary shrink-0" />
              <div>
                <span className="text-[8px] text-text-muted block leading-none uppercase tracking-wider">Level {user.level}</span>
                <span className="text-white font-bold leading-none">{user.xp} XP</span>
              </div>
            </div>

            {/* Current Active UTC clock */}
            <div className="hidden sm:flex items-center gap-2 bg-[#1E293B]/60 px-3 py-1.5 rounded-[12px] border-[1.5px] border-slate-700/50 text-[9px] text-text-muted font-mono uppercase tracking-wider">
              <Clock className="w-3.5 h-3.5 text-text-muted" />
              <span>UTC: 2026-07-12</span>
            </div>

            {/* Exit System Button */}
            <button
              onClick={async () => {
                await signOut(auth);
                setAuthCurrentUser(null);
                setOnboardingComplete(false);
              }}
              className="flex items-center gap-1.5 bg-red-950/20 hover:bg-red-950/40 text-red-400 hover:text-red-300 transition-all px-3 py-1.5 rounded-[12px] border border-red-900/30 uppercase tracking-wider text-[9px] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Exit System</span>
            </button>
          </div>

        </div>
      </header>

      {/* 2. Secondary Tab Navigation Bar */}
      <nav className="bg-bg-dark border-b-[1.5px] border-slate-700/50 py-1 sticky top-[73px] z-30 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-x-auto flex items-center gap-4 no-scrollbar scroll-smooth">
          
          {/* Main Dashboard Tab */}
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`px-1 py-3 text-[10px] uppercase tracking-[0.25em] font-display font-black transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
              activeTab === "dashboard"
                ? "text-primary border-b-2 border-primary pb-2 pt-2.5"
                : "text-text-muted hover:text-white pb-2 pt-2.5"
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-primary" />
            Home Panel
          </button>

          {/* Interactive Muscle Atlas Tab */}
          <button
            onClick={() => setActiveTab("atlas")}
            className={`px-1 py-3 text-[10px] uppercase tracking-[0.25em] font-display font-black transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
              activeTab === "atlas"
                ? "text-primary border-b-2 border-primary pb-2 pt-2.5"
                : "text-text-muted hover:text-white pb-2 pt-2.5"
            }`}
          >
            <Users className="w-3.5 h-3.5 text-primary" />
            Muscle Atlas
          </button>

          {/* Conversational AI Coach Tab */}
          <button
            onClick={() => setActiveTab("coach")}
            className={`px-1 py-3 text-[10px] uppercase tracking-[0.25em] font-display font-black transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
              activeTab === "coach"
                ? "text-primary border-b-2 border-primary pb-2 pt-2.5"
                : "text-text-muted hover:text-white pb-2 pt-2.5"
            }`}
          >
            <Bot className="w-3.5 h-3.5 text-primary" />
            Coach Jax
          </button>

          {/* AI Camera Tracker Tab */}
          <button
            onClick={() => setActiveTab("camera")}
            className={`px-1 py-3 text-[10px] uppercase tracking-[0.25em] font-display font-black transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
              activeTab === "camera"
                ? "text-primary border-b-2 border-primary pb-2 pt-2.5"
                : "text-text-muted hover:text-white pb-2 pt-2.5"
            }`}
          >
            <Camera className="w-3.5 h-3.5 text-primary" />
            Camera Trainer
          </button>

          {/* Workout Split Tab */}
          <button
            onClick={() => setActiveTab("workout")}
            className={`px-1 py-3 text-[10px] uppercase tracking-[0.25em] font-display font-black transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
              activeTab === "workout"
                ? "text-primary border-b-2 border-primary pb-2 pt-2.5"
                : "text-text-muted hover:text-white pb-2 pt-2.5"
            }`}
          >
            <Dumbbell className="w-3.5 h-3.5 text-primary" />
            Personal Splits
          </button>

          {/* Nutrition and Diet Tab */}
          <button
            onClick={() => setActiveTab("nutrition")}
            className={`px-1 py-3 text-[10px] uppercase tracking-[0.25em] font-display font-black transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
              activeTab === "nutrition"
                ? "text-primary border-b-2 border-primary pb-2 pt-2.5"
                : "text-text-muted hover:text-white pb-2 pt-2.5"
            }`}
          >
            <Apple className="w-3.5 h-3.5 text-primary" />
            Macro Diet Log
          </button>

          {/* Challenges Tab */}
          <button
            onClick={() => setActiveTab("challenges")}
            className={`px-1 py-3 text-[10px] uppercase tracking-[0.25em] font-display font-black transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
              activeTab === "challenges"
                ? "text-primary border-b-2 border-primary pb-2 pt-2.5"
                : "text-text-muted hover:text-white pb-2 pt-2.5"
            }`}
          >
            <Trophy className="w-3.5 h-3.5 text-primary" />
            Challenges
          </button>

          {/* Collaborative Community Tab */}
          <button
            onClick={() => setActiveTab("community")}
            className={`px-1 py-3 text-[10px] uppercase tracking-[0.25em] font-display font-black transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
              activeTab === "community"
                ? "text-primary border-b-2 border-primary pb-2 pt-2.5"
                : "text-text-muted hover:text-white pb-2 pt-2.5"
            }`}
          >
            <Users className="w-3.5 h-3.5 text-primary" />
            The Arena
          </button>

          {/* Admin Dashboard (PRD required module) */}
          <button
            onClick={() => setActiveTab("admin")}
            className={`px-1 py-3 text-[10px] uppercase tracking-[0.25em] font-display font-black transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
              activeTab === "admin"
                ? "text-primary border-b-2 border-primary pb-2 pt-2.5"
                : "text-text-muted hover:text-primary pb-2 pt-2.5"
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-primary" />
            Admin Panel
          </button>

        </div>
      </nav>

      {/* 3. Main content body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 relative z-10">
        
        {/* Render Tab Screens */}
        {activeTab === "dashboard" && (
          <div className="space-y-10">
            
            {/* Top Overview Cards Banner */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              
              <div className="bg-[#1E293B] border-[1.5px] border-slate-700/50 p-5 rounded-[20px] shadow-sm relative overflow-hidden group hover-lift transition-all duration-300">
                <span className="text-[9px] font-mono text-text-secondary block uppercase tracking-wider">Active Gym Routine</span>
                <h4 className="text-xl font-display font-black text-white mt-2 truncate">Apex Push-Pull-Legs</h4>
                <p className="text-[10px] font-mono text-primary mt-2">Checked-in at Peak Fitness</p>
              </div>

              <div className="bg-[#1E293B] border-[1.5px] border-slate-700/50 p-5 rounded-[20px] shadow-sm relative overflow-hidden group hover-lift transition-all duration-300">
                <span className="text-[9px] font-mono text-text-secondary block uppercase tracking-wider">Diet Calories Consumed</span>
                <h4 className="text-2xl font-display font-black text-white mt-1.5">
                  410 <span className="text-xs text-text-muted font-mono font-normal">/ 2300 kcal</span>
                </h4>
                <p className="text-[10px] font-mono text-text-muted mt-2">Remaining: 1,890 kcal today</p>
              </div>

              <div className="bg-[#1E293B] border-[1.5px] border-slate-700/50 p-5 rounded-[20px] shadow-sm relative overflow-hidden group hover-lift transition-all duration-300">
                <span className="text-[9px] font-mono text-text-secondary block uppercase tracking-wider">Water Hydration</span>
                <h4 className="text-2xl font-display font-black text-accent mt-1.5">
                  1,500 <span className="text-xs text-text-muted font-mono font-normal">/ 3000 ml</span>
                </h4>
                <p className="text-[10px] font-mono text-text-muted mt-2">Pending: 6 standard glasses</p>
              </div>

              <div className="bg-[#1E293B] border-[1.5px] border-slate-700/50 p-5 rounded-[20px] shadow-sm relative overflow-hidden group hover-lift transition-all duration-300">
                <span className="text-[9px] font-mono text-text-secondary block uppercase tracking-wider">Active Daily Score</span>
                <h4 className="text-2xl font-display font-black text-warning mt-1.5">
                  92.8% <span className="text-xs text-text-muted font-mono font-normal">Health Rank</span>
                </h4>
                <p className="text-[10px] font-mono text-text-muted mt-2">XP level bonus: 1.25x Active</p>
              </div>

            </div>

            {/* AI Biometric Diagnostics & Scoring Engine (PRD mandated core module) */}
            <AIScoringEngine 
              onAddXP={handleEarnXP} 
              userWeight={user.weight}
              onWeightChange={(newWeight) => setUser(prev => ({ ...prev, weight: newWeight }))}
            />

            {/* Daily Login Strike Rate System (PRD mandated core module) */}
            <DailyLoginStrikeRate onAddXP={handleEarnXP} />

            {/* Recharts Weekly Analytics Section */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="bg-[#1E293B] border-[1.5px] border-slate-700/50 p-6 rounded-[20px] shadow-sm cursor-default"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-700/40 pb-4 mb-6 gap-3">
                <div>
                  <h3 className="text-lg font-display font-bold text-white flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    Weekly Performance Analytics
                  </h3>
                  <p className="text-[11px] text-text-secondary font-mono uppercase tracking-wider mt-1">
                    Biometric feedback and energy expenditure trends (7 Days)
                  </p>
                </div>

                {/* Metric Selector Tabs & Export Button */}
                <div className="flex items-center gap-3 self-start sm:self-auto">
                  <div className="flex bg-[#0F172A] p-1 border border-slate-700/60 font-mono text-[9px] tracking-widest rounded-[12px] gap-1">
                    <button
                      onClick={() => setChartMetric("burn")}
                      className={`px-3 py-1.5 rounded-[8px] transition-all cursor-pointer font-bold uppercase ${
                        chartMetric === "burn"
                          ? "bg-primary text-white shadow-sm"
                          : "text-text-muted hover:text-white"
                      }`}
                    >
                      Calorie Burn
                    </button>
                    <button
                      onClick={() => setChartMetric("score")}
                      className={`px-3 py-1.5 rounded-[8px] transition-all cursor-pointer font-bold uppercase ${
                        chartMetric === "score"
                          ? "bg-primary text-white shadow-sm"
                          : "text-text-muted hover:text-white"
                      }`}
                    >
                      Health Score
                    </button>
                    <button
                      onClick={() => setChartMetric("weight")}
                      className={`px-3 py-1.5 rounded-[8px] transition-all cursor-pointer font-bold uppercase ${
                        chartMetric === "weight"
                          ? "bg-primary text-white shadow-sm"
                          : "text-text-muted hover:text-white"
                      }`}
                    >
                      Weight Trend
                    </button>
                  </div>

                  {/* Export Data Button */}
                  <button
                    onClick={handleExportData}
                    className="p-2 bg-[#0F172A] hover:bg-slate-800 text-cyan-400 hover:text-cyan-300 border border-slate-700/60 rounded-[12px] transition-all cursor-pointer flex items-center justify-center"
                    title="Export Data"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Chart Viewport */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="h-72 w-full font-mono text-xs"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <MotionLineChart
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    data={chartMetric === "weight" ? (user.weightHistory || []) : weeklyPerformanceData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" />
                    <XAxis
                      dataKey="day"
                      stroke="rgba(255, 255, 255, 0.4)"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 10 }}
                    />
                    <YAxis
                      stroke="rgba(255, 255, 255, 0.4)"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 10 }}
                      domain={
                        chartMetric === "burn"
                          ? [300, 700]
                          : chartMetric === "score"
                          ? [80, 100]
                          : ["dataMin - 1", "dataMax + 1"]
                      }
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1E293B",
                        borderColor: "rgba(255, 255, 255, 0.1)",
                        color: "#FFFFFF",
                        borderRadius: "12px",
                        fontFamily: "monospace",
                      }}
                      itemStyle={{ color: "#06B6D4" }}
                    />
                    {chartMetric === "burn" ? (
                      <>
                        <Line
                          type="monotone"
                          dataKey="burn"
                          name="Burned (kcal)"
                          stroke="#2563EB"
                          strokeWidth={2.5}
                          dot={{ r: 4, strokeWidth: 1, fill: "#0F172A" }}
                          activeDot={{ r: 6, strokeWidth: 0 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="target"
                          name="Daily Target"
                          stroke="rgba(255,255,255,0.2)"
                          strokeWidth={1.5}
                          strokeDasharray="5 5"
                          dot={false}
                        />
                      </>
                    ) : chartMetric === "score" ? (
                      <Line
                        type="monotone"
                        dataKey="score"
                        name="Health Index (%)"
                        stroke="#06B6D4"
                        strokeWidth={2.5}
                        dot={{ r: 4, strokeWidth: 1, fill: "#0F172A" }}
                        activeDot={{ r: 6, strokeWidth: 0 }}
                      />
                    ) : (
                      <Line
                        type="monotone"
                        dataKey="weight"
                        name="Weight (kg)"
                        stroke="#F59E0B"
                        strokeWidth={2.5}
                        dot={{ r: 4, strokeWidth: 1, fill: "#0F172A" }}
                        activeDot={{ r: 6, strokeWidth: 0 }}
                      />
                    )}
                  </MotionLineChart>
                </ResponsiveContainer>
              </motion.div>

              {/* Chart Insights footer */}
              <div className="mt-4 pt-4 border-t border-slate-700/40 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-[10px] font-mono text-text-muted uppercase tracking-wider">
                <span>Data update synchronized: 1 minute ago</span>
                <span className="text-primary font-bold">
                  {chartMetric === "burn"
                    ? "Weekly Peak: Friday (620 kcal burned)"
                    : chartMetric === "score"
                    ? "Peak Wellness Level: Saturday (95% Health Index)"
                    : "Weight Shift: -1.2 kg net change this week"}
                </span>
              </div>
            </motion.div>

            {/* Middle Section: Streak calendar and Notifications */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Daily Streak / Monthly Training Calendar */}
              <MonthlyInteractiveCalendar onAddXP={handleEarnXP} />

              {/* Live Alerts & Notifications */}
              <div className="bg-[#1E293B] border-[1.5px] border-slate-700/50 rounded-[20px] p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="border-b border-slate-700/40 pb-4 mb-4">
                    <h3 className="text-lg font-display font-bold text-white flex items-center gap-2">
                      <Bell className="w-5 h-5 text-primary shrink-0" />
                      Live System Alerts
                    </h3>
                    <p className="text-[11px] text-text-secondary font-mono uppercase tracking-wider mt-1">Notifications and sports advisories</p>
                  </div>

                  <div className="space-y-3 font-sans text-xs">
                    {notifications.map((notif, i) => (
                      <div key={i} className="bg-[#0F172A]/60 p-3 rounded-[12px] border border-slate-700/40 flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 bg-primary rounded-full mt-1.5 shrink-0 animate-pulse"></span>
                        <p className="text-[#CBD5E1] leading-relaxed text-[11px]">{notif}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-[#0F172A]/60 border border-slate-700/40 p-3 rounded-[12px] flex gap-2 mt-5">
                  <Shield className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <p className="text-[9px] font-mono text-text-muted uppercase tracking-wide leading-relaxed">
                    Ayqenix encryption engines are shielding bio-telemetry reports natively.
                  </p>
                </div>
              </div>

            </div>

            {/* Progress Photo Gallery Section */}
            <ProgressPhotoGallery currentWeight={user.weight} />

            {/* Quick access cards */}
            <div className="bg-[#1E293B] border-[1.5px] border-slate-700/50 rounded-[20px] p-8 text-center max-w-xl mx-auto shadow-md">
              <h4 className="font-display font-black text-white text-xl">Unleash Your Full Athletic Capacity</h4>
              <p className="text-xs text-[#CBD5E1] mt-2 max-w-sm mx-auto leading-relaxed">
                Connect your device webcam to begin Form Correction and automatic repetitions count instantly.
              </p>
              <button
                onClick={() => setActiveTab("camera")}
                className="mt-6 px-6 py-3 bg-primary hover:bg-blue-700 text-white font-display font-bold text-xs uppercase tracking-[0.2em] rounded-[12px] transition-all cursor-pointer shadow-md"
              >
                Open Camera Trainer
              </button>
            </div>

          </div>
        )}

        {activeTab === "atlas" && (
          <div className="space-y-6">
            <MuscleAtlas onSelectExercise={(ex) => setSelectedExercise(ex)} />
          </div>
        )}

        {activeTab === "coach" && (
          <div className="max-w-3xl mx-auto">
            <AICoach />
          </div>
        )}

        {activeTab === "camera" && (
          <div>
            <RepCounter />
          </div>
        )}

        {activeTab === "workout" && (
          <div>
            <WorkoutSystem onEarnXP={handleEarnXP} />
          </div>
        )}

        {activeTab === "nutrition" && (
          <div>
            <NutritionTracker
              onEarnXP={handleEarnXP}
              userWeight={user.weight}
              userHeight={user.height}
              userAge={user.age}
            />
          </div>
        )}

        {activeTab === "challenges" && (
          <div>
            <ChallengesPanel
              xp={user.xp}
              level={user.level}
              streak={user.streak}
              challenges={challenges}
              onCompleteChallenge={handleCompleteChallenge}
            />
          </div>
        )}

        {activeTab === "community" && (
          <div>
            <CommunityFeed onEarnXP={handleEarnXP} userProfileName={user.name} />
          </div>
        )}

        {/* Admin Dashboard */}
        {activeTab === "admin" && (
          <div className="bg-[#1E293B] border-[1.5px] border-slate-700/50 rounded-[20px] p-6 shadow-sm space-y-8">
            <div className="border-b border-slate-700/40 pb-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-display font-bold text-white flex items-center gap-2">
                  <Shield className="w-5 h-5 text-primary" />
                  Ayqenix Admin Command Center
                </h3>
                <p className="text-xs text-text-secondary font-mono mt-1">Active Admin profile: {user.name} (Founder)</p>
              </div>
              
              <div className="bg-[#0F172A] px-3.5 py-1.5 rounded-[12px] border border-slate-700/60 text-xs font-mono">
                <span className="text-[9px] text-text-muted block uppercase tracking-wider">Subscribers Status</span>
                <span className="text-primary font-bold">Active Premium (98.4% Retention)</span>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 font-mono text-xs text-center">
              <div className="bg-[#0F172A]/40 p-4 border border-slate-700/40 rounded-[12px]">
                <span className="text-[9px] text-text-muted uppercase font-bold tracking-wider block">Total Registrations</span>
                <span className="text-lg font-display font-black text-white block mt-1">42,810 Users</span>
                <span className="text-[8px] text-emerald-400 block mt-0.5">+418 this week</span>
              </div>
              <div className="bg-[#0F172A]/40 p-4 border border-slate-700/40 rounded-[12px]">
                <span className="text-[9px] text-text-muted uppercase font-bold tracking-wider block">Gemini API Load</span>
                <span className="text-lg font-display font-black text-accent block mt-1">112,040 Calls</span>
                <span className="text-[8px] text-primary block mt-0.5">Response Time: 0.8s</span>
              </div>
              <div className="bg-[#0F172A]/40 p-4 border border-slate-700/40 rounded-[12px]">
                <span className="text-[9px] text-text-muted uppercase font-bold tracking-wider block">Webcam Active Users</span>
                <span className="text-lg font-display font-black text-error block mt-1">14,210 Session</span>
                <span className="text-[8px] text-error/80 block mt-0.5">Pose Acc: 98.2%</span>
              </div>
              <div className="bg-[#0F172A]/40 p-4 border border-slate-700/40 rounded-[12px]">
                <span className="text-[9px] text-text-muted uppercase font-bold tracking-wider block">Active Streaks Log</span>
                <span className="text-lg font-display font-black text-orange-400 block mt-1">29,812 Users</span>
                <span className="text-[8px] text-orange-400/80 block mt-0.5">Streak record: 412 Days</span>
              </div>
            </div>

            {/* Main Admin Controls Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 text-xs font-mono">
              
              {/* Box 1: Broadcast Custom alerts (content management) */}
              <div className="bg-[#0F172A]/50 p-5 rounded-[20px] border border-slate-700/50 space-y-4">
                <h4 className="text-sm font-bold text-white flex items-center gap-2 font-display border-b border-slate-700/40 pb-2 mb-1 uppercase tracking-wider">
                  <Bell className="w-4 h-4 text-primary" />
                  Broadcast Live Notification
                </h4>
                <div>
                  <label className="text-[9px] text-text-secondary uppercase tracking-wider block mb-1">Message Body</label>
                  <input
                    type="text"
                    value={adminNewNotification}
                    onChange={(e) => setAdminNewNotification(e.target.value)}
                    placeholder="e.g. System upgrade complete! New HIIT schedules loaded..."
                    className="w-full bg-[#1E293B] border border-slate-700/60 focus:border-primary rounded-[12px] px-3 py-2 text-white placeholder-slate-500 focus:outline-none"
                  />
                </div>
                <button
                  onClick={() => {
                    if (!adminNewNotification.trim()) return;
                    setNotifications((prev) => [adminNewNotification, ...prev]);
                    setAdminNewNotification("");
                  }}
                  className="bg-primary hover:bg-blue-700 text-white font-display font-bold px-4 py-2.5 rounded-[12px] text-[10px] uppercase tracking-wider transition-all cursor-pointer"
                >
                  Broadcast Notification
                </button>
              </div>

              {/* Box 2: Challenge Creator (challenge management) */}
              <div className="bg-[#0F172A]/50 p-5 rounded-[20px] border border-slate-700/50 space-y-4">
                <h4 className="text-sm font-bold text-white flex items-center gap-2 font-display border-b border-slate-700/40 pb-2 mb-1 uppercase tracking-wider">
                  <Trophy className="w-4 h-4 text-primary" />
                  Formulate Daily Challenge
                </h4>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[9px] text-text-secondary uppercase tracking-wider block mb-1">Challenge Title</label>
                    <input
                      type="text"
                      value={adminNewChallengeTitle}
                      onChange={(e) => setAdminNewChallengeTitle(e.target.value)}
                      placeholder="e.g. 50 Chest Pushups"
                      className="w-full bg-[#1E293B] border border-slate-700/60 focus:border-primary rounded-[12px] px-3 py-1.5 text-white placeholder-slate-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] text-text-secondary uppercase tracking-wider block mb-1">Muscle Category</label>
                    <select
                      value={adminNewChallengeCategory}
                      onChange={(e: any) => setAdminNewChallengeCategory(e.target.value)}
                      className="w-full bg-[#1E293B] border border-slate-700/60 focus:border-primary rounded-[12px] p-1.5 text-white focus:outline-none cursor-pointer"
                    >
                      <option value="Push-ups">Push-ups</option>
                      <option value="Squats">Squats</option>
                      <option value="Plank">Plank</option>
                      <option value="Hydration">Hydration</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[9px] text-text-secondary uppercase tracking-wider block mb-1">Reward XP</label>
                  <input
                    type="number"
                    value={adminNewChallengeXP}
                    onChange={(e) => setAdminNewChallengeXP(Number(e.target.value))}
                    className="w-24 bg-[#1E293B] border border-slate-700/60 focus:border-primary rounded-[12px] p-1.5 text-white text-center focus:outline-none"
                  />
                </div>

                <button
                  onClick={() => {
                    if (!adminNewChallengeTitle.trim()) return;
                    const newCh: Challenge = {
                      id: "ch_" + Date.now(),
                      title: adminNewChallengeTitle,
                      description: `Perform target challenge of ${adminNewChallengeCategory} for bonus rewards!`,
                      type: "reps",
                      target: 30,
                      current: 0,
                      unit: "reps",
                      rewardXP: adminNewChallengeXP,
                      completed: false,
                      category: adminNewChallengeCategory
                    };
                    setChallenges((prev) => [newCh, ...prev]);
                    setAdminNewChallengeTitle("");
                  }}
                  className="bg-primary hover:bg-blue-700 text-white font-display font-bold px-4 py-2.5 rounded-[12px] text-[10px] uppercase tracking-wider transition-all cursor-pointer"
                >
                  Add Challenge to Pool
                </button>
              </div>

            </div>

            {/* Exercise Management database override */}
            <div className="bg-[#0F172A]/40 border border-slate-700/40 p-5 rounded-[20px]">
              <h4 className="text-sm font-bold text-white font-display flex items-center gap-2 mb-3 uppercase tracking-wider">
                <Dumbbell className="w-5 h-5 text-primary" />
                Exercise Management (Database Library)
              </h4>
              <p className="text-xs text-text-secondary font-sans leading-relaxed mb-4">
                Administrate current active exercises listed on the public Library database.
              </p>

              <div className="overflow-x-auto text-[11px] font-mono">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-700/40 text-text-muted font-bold uppercase text-[9px] tracking-wider">
                      <th className="pb-2">Exercise Name</th>
                      <th className="pb-2">Target Group</th>
                      <th className="pb-2">Equipment</th>
                      <th className="pb-2 text-center">Difficulty</th>
                      <th className="pb-2 text-right">Calories Ratio</th>
                    </tr>
                  </thead>
                  <tbody>
                    {adminExercises.map((ex, i) => (
                      <tr key={i} className="border-b border-slate-800/40 hover:bg-slate-700/20">
                        <td className="py-2.5 font-display font-bold text-white text-xs">{ex.name}</td>
                        <td className="py-2.5 text-primary">{ex.targetMuscle}</td>
                        <td className="py-2.5 text-text-secondary">{ex.equipment}</td>
                        <td className="py-2.5 text-center">
                          <span className={`px-2 py-0.5 rounded-[6px] text-[9px] font-mono tracking-wider uppercase border ${
                            ex.difficulty === "Beginner" ? "border-emerald-500/30 text-emerald-400 bg-emerald-500/5" :
                            ex.difficulty === "Intermediate" ? "border-primary/30 text-primary bg-primary/5" :
                            "border-rose-500/30 text-rose-400 bg-rose-500/5"
                          }`}>
                            {ex.difficulty}
                          </span>
                        </td>
                        <td className="py-2.5 text-right text-white/80 font-sans">{ex.caloriesBurnedPerMin} kcal/m</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

      </main>

      {/* 4. Active Exercise Instructions Popup Modal */}
      {selectedExercise && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-[fadeIn_0.15s_ease-out]">
          <div className="bg-[#1E293B] border-[1.5px] border-slate-700/50 rounded-[24px] w-full max-w-2xl overflow-hidden shadow-2xl">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-700/40 flex justify-between items-center bg-[#0F172A]/40">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-[#1E293B] border border-slate-700/40 text-primary rounded-[12px]">
                  <Dumbbell className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[9px] font-mono text-primary font-bold uppercase tracking-wider">{selectedExercise.targetMuscle} • {selectedExercise.difficulty}</span>
                  <h4 className="text-2xl font-display font-black text-white leading-tight mt-0.5">{selectedExercise.name}</h4>
                </div>
              </div>

              <button
                onClick={() => setSelectedExercise(null)}
                className="text-text-muted hover:text-white p-2 border border-slate-700/60 bg-[#1E293B] rounded-[12px] transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-6 space-y-6 max-h-[640px] md:max-h-[75vh] overflow-y-auto">
              
              {/* Sub parameters */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-[10px] font-mono uppercase font-bold tracking-wider">
                <div className="bg-[#0F172A]/40 p-2.5 rounded-[12px] border border-slate-700/30">
                  <span className="text-[8px] text-text-muted block">Equipment</span>
                  <span className="text-white block mt-1 font-sans font-normal normal-case">{selectedExercise.equipment}</span>
                </div>
                <div className="bg-[#0F172A]/40 p-2.5 rounded-[12px] border border-slate-700/30">
                  <span className="text-[8px] text-text-muted block">Metabolic Burn</span>
                  <span className="text-accent block mt-1 font-sans font-normal normal-case">{selectedExercise.caloriesBurnedPerMin} kcal/min</span>
                </div>
                <div className="bg-[#0F172A]/40 p-2.5 rounded-[12px] border border-slate-700/30 col-span-2">
                  <span className="text-[8px] text-text-muted block">Synergistic Muscles</span>
                  <span className="text-primary block mt-1 font-sans font-normal normal-case truncate">
                    {selectedExercise.secondaryMuscles?.join(", ") || "None"}
                  </span>
                </div>
              </div>

              {/* Instructions steps */}
              <div>
                <h5 className="text-[10px] font-mono text-text-muted uppercase font-bold tracking-wider mb-2">Step-by-Step Training Instructions</h5>
                <ol className="space-y-3 text-sm text-[#CBD5E1] font-sans leading-relaxed">
                  {selectedExercise.instructions.map((step, idx) => (
                    <li key={idx} className="flex gap-3 items-start">
                      <span className="w-6 h-6 rounded-[8px] bg-[#0F172A] border border-slate-700/40 font-mono text-[10px] font-bold flex items-center justify-center text-primary shrink-0">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Tips & Mistakes side-by-side */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
                
                {/* Coaching Tips */}
                <div className="bg-[#0F172A]/40 border border-slate-700/40 p-4 rounded-[16px]">
                  <span className="font-mono text-primary font-bold uppercase tracking-wider block mb-2 text-[10px]">Jax Pro Coaching Tips</span>
                  <ul className="space-y-1.5 list-disc pl-4 text-[#CBD5E1] leading-relaxed text-[11px]">
                    {selectedExercise.coachingTips.map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                </div>

                {/* Common Mistakes */}
                <div className="bg-[#0F172A]/40 border border-slate-700/40 p-4 rounded-[16px]">
                  <span className="font-mono text-error font-bold uppercase tracking-wider block mb-2 text-[10px]">Common Pitfalls to Avoid</span>
                  <ul className="space-y-1.5 list-disc pl-4 text-[#CBD5E1] leading-relaxed text-[11px]">
                    {selectedExercise.commonMistakes.map((mistake, i) => (
                      <li key={i}>{mistake}</li>
                    ))}
                  </ul>
                </div>

              </div>

              {/* Shared Movement Discussion & Tips Section */}
              <div className="border-t border-slate-700/40 pt-6 mt-6">
                <div className="flex items-center justify-between mb-4">
                  <h5 className="text-[10px] font-mono text-primary font-bold uppercase tracking-wider flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" />
                    Athlete Tips & Discussions ({exerciseComments.length})
                  </h5>
                  <span className="text-[9px] font-mono text-text-muted uppercase">Shared Community Logs</span>
                </div>

                {/* Form to submit a comment/tip */}
                <form onSubmit={handleAddComment} className="space-y-3 mb-5">
                  <div className="relative">
                    <textarea
                      value={newCommentText}
                      onChange={(e) => setNewCommentText(e.target.value)}
                      placeholder="Share your setup, form advice, customized cues, or performance tips for this movement..."
                      maxLength={500}
                      rows={3}
                      className="w-full bg-[#0F172A] border border-slate-700/60 focus:border-primary rounded-[16px] p-4 text-xs text-white placeholder-slate-500 focus:outline-none transition-all resize-none pr-12"
                    />
                    <div className="absolute bottom-3 right-3 flex items-center gap-2">
                      <span className="text-[9px] font-mono text-slate-500">
                        {500 - newCommentText.length}
                      </span>
                      <button
                        type="submit"
                        disabled={!newCommentText.trim()}
                        className="p-2 bg-primary hover:bg-blue-600 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-[10px] transition-all cursor-pointer flex items-center justify-center shadow-sm"
                        title="Post Athlete Tip"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </form>

                {/* List of Shared Tips/Comments */}
                {loadingComments ? (
                  <div className="py-6 text-center text-xs font-mono text-text-muted flex items-center justify-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-primary" />
                    <span>Syncing movement telemetry comments...</span>
                  </div>
                ) : exerciseComments.length === 0 ? (
                  <div className="py-8 px-4 rounded-[16px] border border-dashed border-slate-700/40 text-center text-text-secondary bg-[#0F172A]/20">
                    <MessageSquare className="w-6 h-6 text-slate-600 mx-auto mb-2 opacity-50" />
                    <p className="font-serif italic text-xs text-slate-400">No athlete tips shared yet.</p>
                    <p className="text-[9px] font-mono uppercase tracking-wider text-slate-500 mt-1">Be the first to post your setup details or personal tips!</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1">
                    {exerciseComments.map((comment) => {
                      const isOwner = comment.userId === (auth.currentUser?.uid || "guest_user");
                      const upvotedByList = comment.upvotedBy || [];
                      const isUpvotedByMe = upvotedByList.includes(auth.currentUser?.uid || "guest_user");
                      const upvoteCount = comment.upvotesCount || 0;
                      let formattedDate = "Recent";
                      try {
                        formattedDate = new Date(comment.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit"
                        });
                      } catch (_) {}

                      return (
                        <div
                          key={comment.id}
                          className="p-3.5 bg-[#0F172A]/40 border border-slate-700/30 rounded-[14px] flex flex-col justify-between hover:border-slate-700/50 transition-all group"
                        >
                          <div className="flex justify-between items-start gap-2 mb-1.5">
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-bold text-white font-sans">{comment.userName}</span>
                                {comment.userId === "test_user_jax_2026" && (
                                  <span className="text-[8px] font-mono bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-1 font-semibold uppercase">Co-founder</span>
                                )}
                              </div>
                              <span className="text-[9px] font-mono text-slate-500 block mt-0.5">{formattedDate}</span>
                            </div>

                            <div className="flex items-center gap-1.5">
                              {/* Upvote Button */}
                              <button
                                onClick={() => handleToggleUpvoteComment(comment.id)}
                                className={`px-2 py-1 rounded-[8px] transition-all cursor-pointer text-[10px] font-mono font-bold flex items-center gap-1.5 border ${
                                  isUpvotedByMe
                                    ? "bg-primary/20 border-primary text-primary"
                                    : "bg-[#0F172A] border-slate-700/60 text-slate-400 hover:text-white hover:border-slate-700/80"
                                }`}
                                title={isUpvotedByMe ? "Remove upvote" : "Upvote tip"}
                              >
                                <ThumbsUp className={`w-3 h-3 ${isUpvotedByMe ? "fill-primary" : ""}`} />
                                <span>{upvoteCount}</span>
                              </button>

                              {isOwner && (
                                <button
                                  onClick={() => handleDeleteComment(comment.id)}
                                  className="p-1.5 hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 border border-transparent hover:border-rose-500/20 rounded-[8px] transition-all cursor-pointer opacity-0 group-hover:opacity-100"
                                  title="Delete tip"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          </div>
                          <p className="text-xs text-[#CBD5E1] font-sans leading-relaxed whitespace-pre-wrap">{comment.commentText}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>

          </div>
        </div>
      )}

      {/* 5. Export Data Snapshot Modal */}
      {exportedReport && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-[fadeIn_0.15s_ease-out]">
          <div className="bg-[#1E293B] border-[1.5px] border-slate-700/50 rounded-[24px] w-full max-w-lg overflow-hidden shadow-2xl">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-700/40 flex justify-between items-center bg-[#0F172A]/40">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-[#1E293B] border border-slate-700/40 text-primary rounded-[12px]">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[9px] font-mono text-primary font-bold uppercase tracking-wider">Data Snapshot</span>
                  <h4 className="text-xl font-display font-black text-white leading-tight mt-0.5">Exported Data Report</h4>
                </div>
              </div>

              <button
                onClick={() => setExportedReport(null)}
                className="text-text-muted hover:text-white p-2 border border-slate-700/60 bg-[#1E293B] rounded-[12px] transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <p className="text-xs text-text-secondary leading-relaxed">
                Below is a formatted text snapshot of your current telemetry chart (<strong>{exportedReport.metricLabel}</strong>) with average, peak, and minimum bounds.
              </p>

              {/* Text report preview */}
              <div className="bg-[#0F172A] border border-slate-800 p-4 rounded-[16px] max-h-72 overflow-y-auto">
                <pre className="font-mono text-[11px] text-emerald-400 whitespace-pre-wrap leading-relaxed select-text">
                  {exportedReport.text}
                </pre>
              </div>

              {/* CTA Action Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleCopyReportToClipboard}
                  className="flex-1 flex items-center justify-center gap-2 bg-[#0F172A] hover:bg-slate-800 border border-slate-700/60 text-white font-mono text-xs font-bold uppercase tracking-wider py-3 rounded-[16px] transition-all cursor-pointer"
                >
                  {copyFeedback ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <FileText className="w-4 h-4 text-primary" />
                      <span>Copy Report</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleDownloadReportFile}
                  className="flex-1 flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white font-mono text-xs font-bold uppercase tracking-wider py-3 rounded-[16px] transition-all cursor-pointer shadow-md"
                >
                  <Download className="w-4 h-4" />
                  <span>Download .txt</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Persistent global Rest Interval timer */}
      <RestTimer />

    </div>
  );
}

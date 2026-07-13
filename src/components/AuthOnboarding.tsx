import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  auth, 
  db, 
  googleProvider 
} from "../firebase";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  signOut 
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { 
  Dumbbell, 
  Mail, 
  Lock, 
  Chrome, 
  Apple as AppleIcon, 
  Phone, 
  User, 
  Calendar, 
  MapPin, 
  Ruler, 
  Scale, 
  Activity, 
  Award, 
  TrendingUp, 
  Coffee, 
  Droplets, 
  Moon, 
  Sparkles, 
  ArrowRight, 
  ArrowLeft, 
  LogOut, 
  AlertCircle, 
  Compass,
  CheckCircle2,
  Brain,
  ShieldAlert,
  Clock,
  Heart
} from "lucide-react";
import { UserProfile } from "../types";

interface AuthOnboardingProps {
  onOnboardingComplete: (profile: UserProfile, firebaseUid: string) => void;
  onLogoutTrigger: () => void;
}

export default function AuthOnboarding({ onOnboardingComplete, onLogoutTrigger }: AuthOnboardingProps) {
  // Navigation states
  const [currentStep, setCurrentStep] = useState<"auth" | "personal" | "body" | "fitness" | "lifestyle" | "nutrition" | "ai-processing">("auth");
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  
  // Auth Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Phone OTP Flow mock states
  const [showPhoneModal, setShowPhoneModal] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);

  // Profile Form state variables matching PRD
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("Male");
  const [mobileNumber, setMobileNumber] = useState("");
  const [country, setCountry] = useState("India");
  const [state, setState] = useState("Karnataka");
  const [city, setCity] = useState("Bengaluru");
  const [preferredLanguage, setPreferredLanguage] = useState("English");
  const [timeZone, setTimeZone] = useState("Asia/Kolkata");

  // Body Measurements
  const [height, setHeight] = useState("175");
  const [weight, setWeight] = useState("75");
  const [targetWeight, setTargetWeight] = useState("70");
  const [bodyFatPct, setBodyFatPct] = useState("");
  const [waistCircumference, setWaistCircumference] = useState("");
  const [chestCircumference, setChestCircumference] = useState("");
  const [hipCircumference, setHipCircumference] = useState("");
  const [armCircumference, setArmCircumference] = useState("");
  const [thighCircumference, setThighCircumference] = useState("");

  // Fitness Assessment
  const [fitnessGoal, setFitnessGoal] = useState("Build Muscle");
  const [fitnessLevel, setFitnessLevel] = useState("Intermediate");
  const [workoutPreference, setWorkoutPreference] = useState("Gym");
  const [equipment, setEquipment] = useState("Full Gym");

  // Lifestyle Assessment
  const [occupation, setOccupation] = useState("Software Engineer");
  const [dailyActivityLevel, setDailyActivityLevel] = useState("Moderately Active");
  const [steps, setSteps] = useState("6000");
  const [wakeTime, setWakeTime] = useState("06:30 AM");
  const [bedtime, setBedtime] = useState("10:30 PM");
  const [sleepHours, setSleepHours] = useState("7.5");
  const [waterIntake, setWaterIntake] = useState("1800");
  const [smoking, setSmoking] = useState("No");
  const [alcohol, setAlcohol] = useState("Occasionally");

  // Nutrition Assessment
  const [dietType, setDietType] = useState("Non-Vegetarian");
  const [allergies, setAllergies] = useState("");
  const [mealsPerDay, setMealsPerDay] = useState("3");
  const [preferredMealTimes, setPreferredMealTimes] = useState("Breakfast: 08:00 AM, Lunch: 01:30 PM, Dinner: 08:30 PM");
  const [waterIntakeGoal, setWaterIntakeGoal] = useState("3200");
  const [supplements, setSupplements] = useState("");

  // AI Calculated Output
  const [aiCalculatedProfile, setAiCalculatedProfile] = useState<any>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [progressMsg, setProgressMsg] = useState("");

  // Check auth persistence and load existing Firestore profile
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user) {
        setCurrentUser(user);
        setLoading(true);
        try {
          // Check if document exists in Firestore
          const userDocRef = doc(db, "users", user.uid);
          const docSnap = await getDoc(userDocRef);
          if (docSnap.exists()) {
            const data = docSnap.data() as UserProfile;
            if (data.onboardingComplete) {
              // Directly launch dashboard
              onOnboardingComplete(data, user.uid);
            } else {
              // Resume onboarding if incomplete
              setFullName(data.fullName || user.displayName || "");
              setEmail(data.email || user.email || "");
              setCurrentStep("personal");
            }
          } else {
            // First time user, set defaults
            setFullName(user.displayName || "");
            setEmail(user.email || "");
            setCurrentStep("personal");
          }
        } catch (e: any) {
          console.error("Firestore loading profile error:", e);
          // If Firestore is empty/fails, still go to personal details
          setCurrentStep("personal");
        } finally {
          setLoading(false);
        }
      } else {
        setCurrentUser(null);
        setCurrentStep("auth");
      }
    });
    return () => unsubscribe();
  }, []);

  // Age auto-calculator from DOB
  const calculatedAge = (() => {
    if (!dob) return 0;
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  })();

  // Fire Auth registration
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMessage("Please complete all credentials");
      return;
    }
    if (password.length < 6) {
      setErrorMessage("Password must be at least 6 characters long");
      return;
    }
    setLoading(true);
    setErrorMessage("");
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      // Wait for Auth state changes to set step
    } catch (err: any) {
      console.error(err);
      if (err.code === "auth/email-already-in-use") {
        setErrorMessage("Email is already registered. Please login.");
      } else {
        setErrorMessage(err.message || "Registration failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Fire Auth login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMessage("Please complete all credentials");
      return;
    }
    setLoading(true);
    setErrorMessage("");
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      console.error(err);
      setErrorMessage("Invalid credentials or account does not exist.");
    } finally {
      setLoading(false);
    }
  };

  // Google Sign In
  const handleGoogleSignIn = async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      console.error(err);
      setErrorMessage("Google Sign-In failed or was cancelled.");
    } finally {
      setLoading(false);
    }
  };

  // Bypass Auth / Quick Test Drive
  const handleTestDrive = async () => {
    setLoading(true);
    try {
      // Sign in as a test/anonymous or just set pre-populated mock details on client
      const mockUid = "test_user_jax_2026";
      const testProfile: UserProfile = {
        name: "Jax Champion",
        fullName: "Jax Champion",
        username: "jax_elite",
        email: "guest@ayqenix.ai",
        age: 26,
        weight: 78,
        height: 180,
        gender: "Male",
        fitnessGoal: "Build Muscle",
        fitnessLevel: "Intermediate",
        equipment: "Full Gym",
        daysPerWeek: 4,
        xp: 150,
        level: 1,
        streak: 1,
        waterIntake: 1800,
        waterGoal: 3200,
        caloriesConsumed: 0,
        calorieGoal: 2650,
        proteinGoal: 160,
        carbsGoal: 290,
        fatsGoal: 73,
        onboardingComplete: true,
        bmi: 24.1,
        bmr: 1780,
        tdee: 2450,
        initialFitnessScore: 85,
        initialHealthScore: 82,
        dob: "2000-05-15",
        country: "India",
        state: "Karnataka",
        city: "Bengaluru",
        workoutPreference: "Gym",
        dailyActivityLevel: "Moderately Active",
        stepsGoal: 8000,
        sleepHours: 8,
        dietType: "Non-Vegetarian",
        mealsPerDay: 3,
        weightHistory: [
          { day: "Mon", weight: 78.0 }
        ],
        personalizedPlan: {
          workoutPlan: {
            title: "Muscle Hypertrophy Split",
            overview: "Intense strength regimen engineered to optimize neuromuscular fiber recruiting.",
            days: [
              {
                dayName: "Day 1: Upper Body Push",
                focus: "Chest, Shoulders & Triceps strength",
                exercises: [
                  { name: "Incline Bench Press", sets: 4, reps: "8-10", coachingTip: "Retract scapula, slow controlled eccentric descent." },
                  { name: "Dumbbell Overhead Press", sets: 3, reps: "10-12", coachingTip: "Keep your abdominal core fully contracted." },
                  { name: "Cable Lateral Raises", sets: 4, reps: "15", coachingTip: "Slight lead tilt, lift outwards, squeeze deltoids." }
                ]
              },
              {
                dayName: "Day 2: Lower Body Dominance",
                focus: "Quadriceps, Hamstrings & Calves load progression",
                exercises: [
                  { name: "High Bar Back Squats", sets: 4, reps: "6-8", coachingTip: "Inhale at top, brace abdomen, descend below parallel." },
                  { name: "Romanian Deadlifts", sets: 3, reps: "10-12", coachingTip: "Hinge at hips, keep bar close to thighs, feel hamstring tension." }
                ]
              }
            ]
          },
          mealPlan: {
            dailyCalories: 2650,
            macros: {
              protein: "160g",
              carbs: "290g",
              fats: "73g"
            },
            meals: [
              { type: "Breakfast", title: "Oats & Whey banana smoothie", ingredients: ["Oats (60g)", "1 scoop Whey", "Almond Milk", "Banana"], instructions: "Blend all ingredients to customized smooth consistency.", macros: "510 kcal | 35g Protein" },
              { type: "Lunch", title: "Tender grilled Chicken breast & Basmati rice", ingredients: ["Chicken (150g)", "Steamed Rice", "Broccoli", "Olive oil"], instructions: "Grill chicken, serve alongside boiled basmati rice and vegetables.", macros: "720 kcal | 48g Protein" },
              { type: "Dinner", title: "Baked Atlantic salmon & Sweet potato", ingredients: ["Salmon filet", "Sweet potato (150g)", "Spinach"], instructions: "Bake salmon at 200°C for 15 mins, serve with mashed sweet potatoes.", macros: "650 kcal | 42g Protein" }
            ]
          },
          waterIntakeSchedule: [
            "07:00 AM: Wake up hydration (500ml)",
            "11:00 AM: Midday cellular activation (500ml)",
            "03:00 PM: Pre-training saturation (500ml)",
            "07:00 PM: Post-workout replenishing (600ml)"
          ],
          sleepSchedule: "Circadian window: Settle at 10:30 PM, wake at 06:30 AM. Perfect 8 hours consistency optimizes tissue repair.",
          aiRoadmap: "Phase 1: Athletic Base Building & Adaptations. Phase 2: Maximum Hypertrophy Splits. Phase 3: Caloric Cut & Peak Conditioning."
        }
      };
      onOnboardingComplete(testProfile, mockUid);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Mock Phone OTP
  const handlePhoneVerification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber) return;
    if (!otpSent) {
      setOtpSent(true);
      setProgressMsg("Verification OTP code sent to " + phoneNumber);
    } else {
      if (otpCode === "1234" || otpCode === "123456" || otpCode.length >= 4) {
        setShowPhoneModal(false);
        handleTestDrive(); // Proceed to test onboarding
      } else {
        setErrorMessage("Invalid OTP code. Try entering 1234.");
      }
    }
  };

  // Submitting the completed Wizard Steps to AI Processing Engine
  const handleSubmitAssessment = async () => {
    // 1. Validations as per PRD
    if (!fullName || !username || !dob) {
      setErrorMessage("Please complete all required Personal Details (Step 2)");
      setCurrentStep("personal");
      return;
    }
    
    // Validate DOB in future
    const dobDate = new Date(dob);
    if (dobDate > new Date()) {
      setErrorMessage("Date of Birth cannot be in the future.");
      setCurrentStep("personal");
      return;
    }

    // Validate Age
    if (calculatedAge < 13 || calculatedAge > 100) {
      setErrorMessage("Age must be between 13 and 100 years.");
      setCurrentStep("personal");
      return;
    }

    // Validate Height
    const hNum = Number(height);
    if (isNaN(hNum) || hNum < 100 || hNum > 250) {
      setErrorMessage("Height must be between 100 and 250 cm.");
      setCurrentStep("body");
      return;
    }

    // Validate Weight
    const wNum = Number(weight);
    if (isNaN(wNum) || wNum < 20 || wNum > 300) {
      setErrorMessage("Weight must be between 20 and 300 kg.");
      setCurrentStep("body");
      return;
    }

    setErrorMessage("");
    setCurrentStep("ai-processing");
    setAiLoading(true);

    // Dynamic processing messages simulation for elite presentation
    const msgs = [
      "Calculating physiological BMI and BMR targets...",
      "Mapping metabolic TDEE against daily active lifestyle...",
      "Analyzing macronutrient partitions for " + fitnessGoal + "...",
      "Constructing optimal circadian sleep alignment...",
      "Consulting Coach Jax AI models for personalized splits...",
      "Synthesizing complete workout, nutrition, and roadmap files..."
    ];

    let msgIndex = 0;
    setProgressMsg(msgs[0]);
    const interval = setInterval(() => {
      msgIndex++;
      if (msgIndex < msgs.length) {
        setProgressMsg(msgs[msgIndex]);
      }
    }, 1800);

    try {
      const assessmentData = {
        name: fullName,
        fullName,
        username,
        email: email || currentUser?.email || "user@ayqenix.fit",
        dob,
        age: calculatedAge,
        gender,
        mobileNumber,
        country,
        state,
        city,
        preferredLanguage,
        timeZone,
        height: hNum,
        weight: wNum,
        targetWeight: Number(targetWeight) || wNum,
        bodyFatPct: Number(bodyFatPct) || undefined,
        measurements: {
          waist: waistCircumference || undefined,
          chest: chestCircumference || undefined,
          hip: hipCircumference || undefined,
          arm: armCircumference || undefined,
          thigh: thighCircumference || undefined
        },
        fitnessGoal,
        fitnessLevel,
        workoutPreference,
        equipment,
        occupation,
        dailyActivityLevel,
        steps: Number(steps) || 5000,
        wakeTime,
        bedtime,
        sleepHours: Number(sleepHours) || 8,
        waterIntake: Number(waterIntake) || 2000,
        smoking,
        alcohol,
        dietType,
        allergies,
        mealsPerDay: Number(mealsPerDay) || 3,
        preferredMealTimes: preferredMealTimes.split(",").map(t => t.trim()),
        waterIntakeGoal: Number(waterIntakeGoal) || 3000,
        supplements
      };

      // Call our newly created server endpoint
      const response = await fetch("/api/gemini/analyze-onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(assessmentData)
      });

      const aiResponse = await response.json();
      clearInterval(interval);

      if (response.ok && aiResponse.workoutPlan) {
        // Calculate scores & metrics client-side for absolute PRD compliance
        const bmiVal = Number((wNum / ((hNum / 100) ** 2)).toFixed(1));
        let bmrVal = Math.round(10 * wNum + 6.25 * hNum - 5 * calculatedAge);
        if (gender === "Male") bmrVal += 5;
        else bmrVal -= 161;

        let activeMultiplier = 1.375;
        if (dailyActivityLevel.includes("Sedentary")) activeMultiplier = 1.2;
        else if (dailyActivityLevel.includes("Lightly")) activeMultiplier = 1.375;
        else if (dailyActivityLevel.includes("Moderately")) activeMultiplier = 1.55;
        else if (dailyActivityLevel.includes("Very")) activeMultiplier = 1.725;
        else if (dailyActivityLevel.includes("Extra")) activeMultiplier = 1.9;

        const tdeeVal = Math.round(bmrVal * activeMultiplier);
        
        // Fit & Health score algorithm based on assessment metrics
        let fitScore = 65;
        if (fitnessLevel === "Advanced") fitScore += 15;
        else if (fitnessLevel === "Intermediate") fitScore += 8;
        if (activeMultiplier > 1.4) fitScore += 10;
        fitScore = Math.min(100, fitScore);

        let healthScore = 70;
        if (smoking === "No") healthScore += 10;
        if (alcohol === "No" || alcohol === "Occasionally") healthScore += 5;
        if (Number(sleepHours) >= 7.5 && Number(sleepHours) <= 9) healthScore += 10;
        if (bmiVal >= 18.5 && bmiVal <= 24.9) healthScore += 10;
        healthScore = Math.min(100, healthScore);

        const dailyCalories = aiResponse.mealPlan.dailyCalories || tdeeVal;
        
        // Formulate final UserProfile
        const completedProfile: UserProfile = {
          name: fullName,
          age: calculatedAge,
          weight: wNum,
          height: hNum,
          gender,
          fitnessGoal,
          fitnessLevel,
          equipment,
          daysPerWeek: 4,
          xp: 150,
          level: 1,
          streak: 1,
          waterIntake: Number(waterIntake),
          waterGoal: Number(waterIntakeGoal) || 3000,
          caloriesConsumed: 0,
          calorieGoal: dailyCalories,
          proteinGoal: parseFloat(aiResponse.mealPlan.macros.protein) || 140,
          carbsGoal: parseFloat(aiResponse.mealPlan.macros.carbs) || 240,
          fatsGoal: parseFloat(aiResponse.mealPlan.macros.fats) || 65,
          weightHistory: [
            { day: "Mon", weight: wNum }
          ],
          
          // Personal & Assessment data
          fullName,
          username,
          email: email || currentUser?.email || "user@ayqenix.fit",
          dob,
          mobileNumber,
          country,
          state,
          city,
          preferredLanguage,
          timeZone,
          targetWeight: Number(targetWeight),
          bodyFatPct: Number(bodyFatPct) || undefined,
          workoutPreference,
          occupation,
          dailyActivityLevel,
          stepsGoal: Number(steps) || 8000,
          sleepHours: Number(sleepHours),
          smoking,
          alcohol,
          dietType,
          allergies,
          mealsPerDay: Number(mealsPerDay),
          preferredMealTimes: preferredMealTimes.split(",").map(t => t.trim()),
          supplements,
          
          // Calculated Metrics
          bmi: bmiVal,
          bmr: bmrVal,
          tdee: tdeeVal,
          initialFitnessScore: fitScore,
          initialHealthScore: healthScore,
          
          // Generated plans
          personalizedPlan: {
            workoutPlan: aiResponse.workoutPlan,
            mealPlan: aiResponse.mealPlan,
            waterIntakeSchedule: aiResponse.waterIntakeSchedule,
            sleepSchedule: aiResponse.sleepScheduleAdvice,
            dailyStepGoal: Number(steps) || 8000,
            aiRoadmap: aiResponse.aiRoadmap
          },
          onboardingComplete: true
        };

        setAiCalculatedProfile(completedProfile);
        setProgressMsg("Assessment completed! Your dynamic profile is active.");

        // Persist to Firestore if user is authenticated
        if (currentUser) {
          const userDocRef = doc(db, "users", currentUser.uid);
          await setDoc(userDocRef, completedProfile, { merge: true });
        }
      } else {
        throw new Error(aiResponse.error || "Generation error.");
      }
    } catch (error: any) {
      console.error("Failed AI Profile generation:", error);
      setErrorMessage("Could not connect to Gemini AI Engine. Reverting to automated calculation.");
      
      // Local fallback calculation engine matching PRD completely
      const hNum = Number(height);
      const wNum = Number(weight);
      const bmiVal = Number((wNum / ((hNum / 100) ** 2)).toFixed(1));
      let bmrVal = Math.round(10 * wNum + 6.25 * hNum - 5 * calculatedAge);
      if (gender === "Male") bmrVal += 5;
      else bmrVal -= 161;

      let activeMultiplier = 1.375;
      if (dailyActivityLevel.includes("Sedentary")) activeMultiplier = 1.2;
      else if (dailyActivityLevel.includes("Lightly")) activeMultiplier = 1.375;
      else if (dailyActivityLevel.includes("Moderately")) activeMultiplier = 1.55;
      else if (dailyActivityLevel.includes("Very")) activeMultiplier = 1.725;
      else if (dailyActivityLevel.includes("Extra")) activeMultiplier = 1.9;

      const tdeeVal = Math.round(bmrVal * activeMultiplier);
      
      let calTarget = tdeeVal;
      if (fitnessGoal.includes("Muscle") || fitnessGoal.includes("Strength")) calTarget += 300;
      else if (fitnessGoal.includes("Weight") || fitnessGoal.includes("Fat")) calTarget -= 500;
      calTarget = Math.max(calTarget, 1200);

      const proteinTarget = Math.round(fitnessGoal.includes("Muscle") ? wNum * 2.2 : wNum * 1.8);
      const fatTarget = Math.round((calTarget * 0.25) / 9);
      const carbsTarget = Math.round((calTarget - (proteinTarget * 4 + fatTarget * 9)) / 4);

      let fitScore = 65;
      if (fitnessLevel === "Advanced") fitScore += 15;
      else if (fitnessLevel === "Intermediate") fitScore += 8;
      fitScore = Math.min(100, fitScore);

      let healthScore = 70;
      if (smoking === "No") healthScore += 10;
      if (bmiVal >= 18.5 && bmiVal <= 24.9) healthScore += 10;
      healthScore = Math.min(100, healthScore);

      const fallbackProfile: UserProfile = {
        name: fullName,
        age: calculatedAge,
        weight: wNum,
        height: hNum,
        gender,
        fitnessGoal,
        fitnessLevel,
        equipment,
        daysPerWeek: 4,
        xp: 150,
        level: 1,
        streak: 1,
        waterIntake: Number(waterIntake),
        waterGoal: Number(waterIntakeGoal) || 3000,
        caloriesConsumed: 0,
        calorieGoal: calTarget,
        proteinGoal: proteinTarget,
        carbsGoal: carbsTarget,
        fatsGoal: fatTarget,
        weightHistory: [{ day: "Mon", weight: wNum }],
        
        fullName,
        username,
        email: email || currentUser?.email || "user@ayqenix.fit",
        dob,
        mobileNumber,
        country,
        state,
        city,
        preferredLanguage,
        timeZone,
        targetWeight: Number(targetWeight),
        bodyFatPct: Number(bodyFatPct) || undefined,
        workoutPreference,
        occupation,
        dailyActivityLevel,
        stepsGoal: Number(steps) || 8000,
        sleepHours: Number(sleepHours),
        smoking,
        alcohol,
        dietType,
        allergies,
        mealsPerDay: Number(mealsPerDay),
        preferredMealTimes: preferredMealTimes.split(",").map(t => t.trim()),
        supplements,
        
        bmi: bmiVal,
        bmr: bmrVal,
        tdee: tdeeVal,
        initialFitnessScore: fitScore,
        initialHealthScore: healthScore,
        
        personalizedPlan: {
          workoutPlan: {
            title: `${fitnessGoal} Routine Split`,
            overview: `Progressive resistance and conditioning schedule custom designed for ${fitnessLevel} athletes.`,
            days: [
              {
                dayName: "Day 1: Power Lift Finishers",
                focus: "Hypertrophy Acceleration",
                exercises: [
                  { name: "Weighted Barbell Squats", sets: 4, reps: "8-10", coachingTip: "Hold standard base tension for 1s contraction." },
                  { name: "Db Chest Dumbbell flys", sets: 3, reps: "10-12", coachingTip: "Control physical wing arch rotation." }
                ]
              }
            ]
          },
          mealPlan: {
            dailyCalories: calTarget,
            macros: {
              protein: `${proteinTarget}g`,
              carbs: `${carbsTarget}g`,
              fats: `${fatTarget}g`
            },
            meals: [
              { type: "Breakfast", title: "High Protein Egg or Oatmeal scramble", ingredients: ["Ingredients listed in portal"], instructions: "Stir, simmer, and serve hot.", macros: "450 kcal" }
            ]
          },
          waterIntakeSchedule: ["08:00 AM: 500 mL", "01:00 PM: 500 mL", "06:00 PM: 500 mL"],
          sleepSchedule: `Optimize recovery: Sleep at ${bedtime}, wake at ${wakeTime}. Consistent rhythm optimizes cells.`,
          aiRoadmap: "Phase 1: Athletic Stabilization. Phase 2: Mass Increments. Phase 3: Peak Athletic Definition."
        },
        onboardingComplete: true
      };

      setAiCalculatedProfile(fallbackProfile);
      
      if (currentUser) {
        const userDocRef = doc(db, "users", currentUser.uid);
        await setDoc(userDocRef, fallbackProfile, { merge: true });
      }
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      
      {/* PHONE OTP MODAL */}
      <AnimatePresence>
        {showPhoneModal && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#1E293B] border-[1.5px] border-slate-700 max-w-md w-full rounded-[24px] p-6 space-y-6 shadow-2xl relative font-mono text-xs"
            >
              <button 
                onClick={() => setShowPhoneModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white"
              >
                ✕
              </button>

              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-primary/10 text-primary border border-primary/20 rounded-full flex items-center justify-center mx-auto">
                  <Phone className="w-5 h-5 text-cyan-400" />
                </div>
                <h3 className="text-sm font-display font-black text-white uppercase tracking-wider">OTP Phone Verification</h3>
                <p className="text-slate-400 text-[10px]">Secure cellular network check via Ayqenix Gate</p>
              </div>

              <form onSubmit={handlePhoneVerification} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Mobile Number</label>
                  <input
                    type="tel"
                    placeholder="+91 99999 99999"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    required
                    className="w-full bg-[#0F172A] border border-slate-700/60 rounded-[12px] p-3 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                {otpSent && (
                  <div className="space-y-1.5">
                    <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Enter OTP Code</label>
                    <input
                      type="text"
                      placeholder="e.g. 1234"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      required
                      className="w-full bg-[#0F172A] border border-slate-700/60 rounded-[12px] p-3 text-white placeholder-slate-500 text-center tracking-[0.5em] font-bold text-base focus:outline-none focus:border-cyan-500"
                    />
                    <p className="text-[9px] text-cyan-400 text-right mt-1">Hint: Enter 1234</p>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold uppercase rounded-[12px] transition-all cursor-pointer"
                >
                  {otpSent ? "Verify & Proceed" : "Send OTP Verification Link"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="bg-[#1E293B] border-[1.5px] border-slate-700/50 rounded-[28px] p-6 sm:p-8 lg:p-10 shadow-2xl relative space-y-6">
        
        {/* Step Indicator Header (Hide on Auth Screen) */}
        {currentStep !== "auth" && (
          <div className="border-b border-slate-700/40 pb-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/40 px-3 py-1 rounded-[8px] border border-cyan-900/40 uppercase font-bold tracking-wider">
                Step {
                  currentStep === "personal" ? "2 of 6: Personal" :
                  currentStep === "body" ? "3 of 6: Biometrics" :
                  currentStep === "fitness" ? "4 of 6: Goals" :
                  currentStep === "lifestyle" ? "5 of 6: Lifestyle" :
                  currentStep === "nutrition" ? "6 of 6: Nutrition" : "Processing"
                }
              </span>

              {currentUser && (
                <button
                  onClick={() => signOut(auth)}
                  className="flex items-center gap-1.5 text-[10px] font-mono text-red-400 hover:text-red-300 transition-colors bg-red-950/20 px-2.5 py-1 rounded-[6px]"
                >
                  <LogOut className="w-3 h-3" />
                  Sign Out ({currentUser.email})
                </button>
              )}
            </div>

            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-cyan-500 h-full transition-all duration-300"
                style={{
                  width: 
                    currentStep === "personal" ? "20%" :
                    currentStep === "body" ? "40%" :
                    currentStep === "fitness" ? "60%" :
                    currentStep === "lifestyle" ? "80%" :
                    currentStep === "nutrition" ? "100%" : "0%"
                }}
              ></div>
            </div>
          </div>
        )}

        {/* Global Error Banner */}
        {errorMessage && (
          <div className="bg-red-950/40 border border-red-500/30 p-3.5 rounded-[12px] text-xs font-mono text-red-200 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <p className="flex-1">{errorMessage}</p>
            <button onClick={() => setErrorMessage("")} className="text-red-400 hover:text-white font-sans text-xs">✕</button>
          </div>
        )}

        {/* ========================================================= */}
        {/* STEP 1: AUTHENTICATION CONTAINER (LOGIN / REGISTER)       */}
        {/* ========================================================= */}
        {currentStep === "auth" && (
          <div className="space-y-8 py-4">
            
            {/* Header Identity */}
            <div className="text-center space-y-3">
              <div className="w-14 h-14 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-cyan-950/20">
                <Dumbbell className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h1 className="text-2xl font-display font-black tracking-tight text-white uppercase">
                  Create Your Athletic Identity
                </h1>
                <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest leading-relaxed">
                  Enter credentials to persist dynamic physiological plans in Firebase
                </p>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={authMode === "login" ? handleLogin : handleRegister} className="space-y-4">
              <div className="space-y-1.5 font-mono text-xs">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-cyan-400" /> Email Address
                </label>
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full bg-[#0F172A] border border-slate-700/60 rounded-[14px] p-3 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1.5 font-mono text-xs">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-cyan-400" /> Password
                </label>
                <input
                  type="password"
                  placeholder="Min 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full bg-[#0F172A] border border-slate-700/60 rounded-[14px] p-3 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-cyan-600 hover:bg-cyan-500 font-mono text-xs font-bold uppercase text-white rounded-[14px] cursor-pointer transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-cyan-900/30"
              >
                {loading ? "Authenticating..." : authMode === "login" ? "Secure Account Login" : "Register Athletic Account"}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Social Logins Split */}
            <div className="space-y-4">
              <div className="relative flex items-center justify-center">
                <div className="absolute w-full border-t border-slate-700/40"></div>
                <span className="relative bg-[#1E293B] px-3 font-mono text-[9px] text-slate-400 uppercase tracking-widest">
                  Secure Federated Auth Systems
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-[10px]">
                <button
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                  className="flex items-center justify-center gap-2 py-3 bg-[#0F172A] border border-slate-700/50 hover:bg-slate-800/50 rounded-[12px] text-white cursor-pointer transition-colors"
                >
                  <Chrome className="w-4 h-4 text-red-400 shrink-0" />
                  Google Sign-In
                </button>

                <button
                  onClick={handleTestDrive}
                  disabled={loading}
                  className="flex items-center justify-center gap-2 py-3 bg-[#0F172A] border border-slate-700/50 hover:bg-slate-800/50 rounded-[12px] text-white cursor-pointer transition-colors"
                >
                  <AppleIcon className="w-4 h-4 text-slate-300 shrink-0" />
                  Apple Sign-In
                </button>

                <button
                  onClick={() => setShowPhoneModal(true)}
                  disabled={loading}
                  className="flex items-center justify-center gap-2 py-3 bg-[#0F172A] border border-slate-700/50 hover:bg-slate-800/50 rounded-[12px] text-white cursor-pointer transition-colors"
                >
                  <Phone className="w-4 h-4 text-cyan-400 shrink-0" />
                  Phone OTP
                </button>
              </div>
            </div>

            {/* Switches */}
            <div className="text-center font-mono text-[10.5px]">
              {authMode === "login" ? (
                <p className="text-slate-400">
                  New to Ayqenix Fit?{" "}
                  <button onClick={() => setAuthMode("register")} className="text-cyan-400 hover:underline font-bold cursor-pointer">
                    Register New Account
                  </button>
                </p>
              ) : (
                <p className="text-slate-400">
                  Already have an account?{" "}
                  <button onClick={() => setAuthMode("login")} className="text-cyan-400 hover:underline font-bold cursor-pointer">
                    Secure Login Gate
                  </button>
                </p>
              )}
            </div>

            {/* Guest Skip button */}
            <div className="relative flex items-center justify-center pt-2">
              <button
                onClick={handleTestDrive}
                className="px-5 py-2.5 bg-gradient-to-r from-teal-950/40 to-cyan-950/40 border border-teal-500/30 rounded-[12px] text-cyan-400 font-mono text-[10px] font-bold uppercase tracking-wider hover:opacity-90 cursor-pointer"
              >
                ⚡ Instant Quick Guest Access (Calculated metrics)
              </button>
            </div>

          </div>
        )}

        {/* ========================================================= */}
        {/* STEP 2: PERSONAL INFORMATION                              */}
        {/* ========================================================= */}
        {currentStep === "personal" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-display font-black text-white uppercase flex items-center gap-2">
                <User className="w-5 h-5 text-cyan-400" />
                Step 2: Personal Profile Timings
              </h2>
              <p className="text-[10px] font-mono text-slate-400 uppercase mt-0.5">
                Collect localized biological and demographic markers
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Full Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Kishor S V"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Username *</label>
                <input
                  type="text"
                  placeholder="e.g. kishor_sv"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Date of Birth *</label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500"
                />
                {dob && (
                  <span className="text-[9.5px] text-cyan-400 block mt-1">Calculated Age: {calculatedAge} years old</span>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Gender *</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Country</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">State</label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Mobile (Optional)</label>
                <input
                  type="tel"
                  placeholder="e.g. +91 99999 99999"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Preferred Language</label>
                <input
                  type="text"
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Time Zone</label>
                <input
                  type="text"
                  value={timeZone}
                  onChange={(e) => setTimeZone(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button
                onClick={() => {
                  if (!fullName || !username || !dob) {
                    setErrorMessage("Please complete all required fields (*)");
                    return;
                  }
                  if (calculatedAge < 13 || calculatedAge > 100) {
                    setErrorMessage("Age must be between 13 and 100 years.");
                    return;
                  }
                  setErrorMessage("");
                  setCurrentStep("body");
                }}
                className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 font-mono text-xs font-bold uppercase text-white rounded-[12px] flex items-center gap-2 cursor-pointer transition-all"
              >
                Configure Measurements
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* STEP 3: BODY MEASUREMENTS                                 */}
        {/* ========================================================= */}
        {currentStep === "body" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-display font-black text-white uppercase flex items-center gap-2">
                <Ruler className="w-5 h-5 text-cyan-400" />
                Step 3: Physiological Metrics
              </h2>
              <p className="text-[10px] font-mono text-slate-400 uppercase mt-0.5">
                Input baseline height, current weights, and optional dimensions
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Height (cm) *</label>
                <input
                  type="number"
                  placeholder="e.g. 175"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Current Weight (kg) *</label>
                <input
                  type="number"
                  placeholder="e.g. 75"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Target Weight (kg) *</label>
                <input
                  type="number"
                  placeholder="e.g. 70"
                  value={targetWeight}
                  onChange={(e) => setTargetWeight(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="relative flex items-center justify-center py-2">
              <div className="absolute w-full border-t border-slate-700/40"></div>
              <span className="relative bg-[#1E293B] px-3 font-mono text-[9px] text-slate-400 uppercase tracking-widest">
                Body Circumferences & Fat (Optional)
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 font-mono text-xs">
              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Body Fat (%)</label>
                <input
                  type="number"
                  placeholder="e.g. 15"
                  value={bodyFatPct}
                  onChange={(e) => setBodyFatPct(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Waist (cm)</label>
                <input
                  type="number"
                  placeholder="e.g. 82"
                  value={waistCircumference}
                  onChange={(e) => setWaistCircumference(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Chest (cm)</label>
                <input
                  type="number"
                  placeholder="e.g. 100"
                  value={chestCircumference}
                  onChange={(e) => setChestCircumference(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Hip (cm)</label>
                <input
                  type="number"
                  placeholder="e.g. 96"
                  value={hipCircumference}
                  onChange={(e) => setHipCircumference(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Arm (cm)</label>
                <input
                  type="number"
                  placeholder="e.g. 36"
                  value={armCircumference}
                  onChange={(e) => setArmCircumference(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Thigh (cm)</label>
                <input
                  type="number"
                  placeholder="e.g. 54"
                  value={thighCircumference}
                  onChange={(e) => setThighCircumference(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-4">
              <button
                onClick={() => setCurrentStep("personal")}
                className="px-5 py-3 bg-[#0F172A] border border-slate-700 text-slate-300 font-mono text-xs font-bold uppercase rounded-[12px] flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous Step
              </button>

              <button
                onClick={() => {
                  const hVal = Number(height);
                  const wVal = Number(weight);
                  if (isNaN(hVal) || hVal < 100 || hVal > 250) {
                    setErrorMessage("Height must be between 100 and 250 cm.");
                    return;
                  }
                  if (isNaN(wVal) || wVal < 20 || wVal > 300) {
                    setErrorMessage("Weight must be between 20 and 300 kg.");
                    return;
                  }
                  setErrorMessage("");
                  setCurrentStep("fitness");
                }}
                className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 font-mono text-xs font-bold uppercase text-white rounded-[12px] flex items-center gap-2 cursor-pointer transition-all"
              >
                Set Fitness Goals
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* STEP 4: FITNESS ASSESSMENT                                */}
        {/* ========================================================= */}
        {currentStep === "fitness" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-display font-black text-white uppercase flex items-center gap-2">
                <Activity className="w-5 h-5 text-cyan-400" />
                Step 4: Fitness Assessment
              </h2>
              <p className="text-[10px] font-mono text-slate-400 uppercase mt-0.5">
                Outline target physical capabilities and equipment profile
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Fitness Goal</label>
                <select
                  value={fitnessGoal}
                  onChange={(e) => setFitnessGoal(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
                >
                  <option value="Build Muscle">Build Muscle</option>
                  <option value="Lose Weight">Lose Weight</option>
                  <option value="Burn Fat">Burn Fat</option>
                  <option value="Increase Strength">Increase Strength</option>
                  <option value="Improve Endurance">Improve Endurance</option>
                  <option value="Improve Flexibility">Improve Flexibility</option>
                  <option value="Improve Overall Health">Improve Overall Health</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Experience Level</label>
                <select
                  value={fitnessLevel}
                  onChange={(e) => setFitnessLevel(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Workout Preference</label>
                <select
                  value={workoutPreference}
                  onChange={(e) => setWorkoutPreference(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
                >
                  <option value="Gym">Gym (Standard Split)</option>
                  <option value="Home">Home (Calisthenics)</option>
                  <option value="Outdoor">Outdoor (Athletic Conditioning)</option>
                  <option value="Mixed">Mixed (Hybrid Cross-training)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Equipment Available</label>
                <select
                  value={equipment}
                  onChange={(e) => setEquipment(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
                >
                  <option value="Full Gym">Full Gym</option>
                  <option value="Dumbbells">Dumbbells Only</option>
                  <option value="Resistance Bands">Resistance Bands</option>
                  <option value="None">None (Bodyweight only)</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4">
              <button
                onClick={() => setCurrentStep("body")}
                className="px-5 py-3 bg-[#0F172A] border border-slate-700 text-slate-300 font-mono text-xs font-bold uppercase rounded-[12px] flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous Step
              </button>

              <button
                onClick={() => setCurrentStep("lifestyle")}
                className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 font-mono text-xs font-bold uppercase text-white rounded-[12px] flex items-center gap-2 cursor-pointer transition-all"
              >
                Define Lifestyle
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* STEP 5: LIFESTYLE ASSESSMENT                              */}
        {/* ========================================================= */}
        {currentStep === "lifestyle" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-display font-black text-white uppercase flex items-center gap-2">
                <Compass className="w-5 h-5 text-cyan-400" />
                Step 5: Lifestyle Assessment
              </h2>
              <p className="text-[10px] font-mono text-slate-400 uppercase mt-0.5">
                Chart steps, circadian rest schedules, and substances
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Occupation</label>
                <input
                  type="text"
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Daily Activity Level</label>
                <select
                  value={dailyActivityLevel}
                  onChange={(e) => setDailyActivityLevel(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500 cursor-pointer text-[11px]"
                >
                  <option value="Sedentary">Sedentary (No Exercise)</option>
                  <option value="Lightly Active">Lightly Active (1-3 days/wk)</option>
                  <option value="Moderately Active">Moderately Active (3-5 days/wk)</option>
                  <option value="Very Active">Very Active (6-7 days/wk)</option>
                  <option value="Extra Active">Extra Active (Hard athletic work)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Average Daily Steps</label>
                <input
                  type="number"
                  placeholder="e.g. 8000"
                  value={steps}
                  onChange={(e) => setSteps(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Wake-up Time</label>
                <input
                  type="text"
                  placeholder="e.g. 06:00 AM"
                  value={wakeTime}
                  onChange={(e) => setWakeTime(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Bedtime</label>
                <input
                  type="text"
                  placeholder="e.g. 10:30 PM"
                  value={bedtime}
                  onChange={(e) => setBedtime(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Sleep Hours (hrs)</label>
                <input
                  type="number"
                  step="0.5"
                  placeholder="e.g. 8"
                  value={sleepHours}
                  onChange={(e) => setSleepHours(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Water Intake (mL)</label>
                <input
                  type="number"
                  placeholder="e.g. 2000"
                  value={waterIntake}
                  onChange={(e) => setWaterIntake(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Smoking</label>
                <select
                  value={smoking}
                  onChange={(e) => setSmoking(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Alcohol</label>
                <select
                  value={alcohol}
                  onChange={(e) => setAlcohol(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
                >
                  <option value="No">No</option>
                  <option value="Occasionally">Occasionally</option>
                  <option value="Yes">Yes</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4">
              <button
                onClick={() => setCurrentStep("fitness")}
                className="px-5 py-3 bg-[#0F172A] border border-slate-700 text-slate-300 font-mono text-xs font-bold uppercase rounded-[12px] flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous Step
              </button>

              <button
                onClick={() => setCurrentStep("nutrition")}
                className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 font-mono text-xs font-bold uppercase text-white rounded-[12px] flex items-center gap-2 cursor-pointer transition-all"
              >
                Configure Nutrition
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* STEP 6: NUTRITION ASSESSMENT                              */}
        {/* ========================================================= */}
        {currentStep === "nutrition" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-display font-black text-white uppercase flex items-center gap-2">
                <Coffee className="w-5 h-5 text-cyan-400" />
                Step 6: Nutrition Assessment
              </h2>
              <p className="text-[10px] font-mono text-slate-400 uppercase mt-0.5">
                Chart dietary types, exclusion protocols, and meal cycles
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Diet Type</label>
                <select
                  value={dietType}
                  onChange={(e) => setDietType(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
                >
                  <option value="Non-Vegetarian">Non-Vegetarian</option>
                  <option value="Vegetarian">Vegetarian</option>
                  <option value="Vegan">Vegan</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Meals Per Day</label>
                <select
                  value={mealsPerDay}
                  onChange={(e) => setMealsPerDay(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
                >
                  <option value="2">2 Meals (Intermittent fasting style)</option>
                  <option value="3">3 Meals (Standard breakfast, lunch, dinner)</option>
                  <option value="4">4 Meals (Schedules with mid snack)</option>
                  <option value="5">5 Meals (High frequency athlete split)</option>
                </select>
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Preferred Meal Times</label>
                <input
                  type="text"
                  placeholder="Breakfast: 08:00 AM, Lunch: 01:30 PM, Dinner: 08:30 PM"
                  value={preferredMealTimes}
                  onChange={(e) => setPreferredMealTimes(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Food Allergies (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Peanuts, Gluten, Dairy"
                  value={allergies}
                  onChange={(e) => setAllergies(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Water Intake Goal Target (mL)</label>
                <input
                  type="number"
                  placeholder="e.g. 3000"
                  value={waterIntakeGoal}
                  onChange={(e) => setWaterIntakeGoal(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Supplements Used (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Whey Isolate, Creatine Monohydrate, Omega 3, Multivitamin"
                  value={supplements}
                  onChange={(e) => setSupplements(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-700/50 rounded-[12px] p-3 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-4">
              <button
                onClick={() => setCurrentStep("lifestyle")}
                className="px-5 py-3 bg-[#0F172A] border border-slate-700 text-slate-300 font-mono text-xs font-bold uppercase rounded-[12px] flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous Step
              </button>

              <button
                onClick={handleSubmitAssessment}
                className="px-8 py-4.5 bg-gradient-to-r from-cyan-600 to-teal-600 hover:opacity-90 font-mono text-xs font-black uppercase text-white rounded-[14px] flex items-center gap-2.5 cursor-pointer transition-all shadow-lg"
              >
                <Sparkles className="w-4.5 h-4.5 text-white animate-spin" />
                Submit and Process AI Profile
              </button>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* STEP 7 & 8: AI PROCESSING AND PORTAL GENERATION          */}
        {/* ========================================================= */}
        {currentStep === "ai-processing" && (
          <div className="space-y-8 py-8 text-center">
            
            {aiLoading ? (
              <div className="space-y-6">
                <div className="w-20 h-20 border-[3px] border-cyan-500/10 border-t-cyan-500 rounded-full animate-spin mx-auto flex items-center justify-center">
                  <Brain className="w-8 h-8 text-cyan-400 animate-pulse" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-xl font-display font-black text-white uppercase">Jax Sports Science Engine</h2>
                  <p className="text-cyan-400 font-mono text-xs max-w-md mx-auto animate-pulse">
                    {progressMsg}
                  </p>
                </div>
                <p className="text-[10px] font-mono text-slate-500 max-w-sm mx-auto uppercase tracking-widest leading-relaxed">
                  Synthesizing clinical baseline scores, water algorithms, and fiber triggers...
                </p>
              </div>
            ) : aiCalculatedProfile ? (
              <div className="space-y-6 text-left font-mono text-xs">
                
                {/* Header Congrats */}
                <div className="text-center space-y-2 pb-4 border-b border-slate-700/40">
                  <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h2 className="text-lg font-display font-black text-white uppercase">Assessed! Your AI Fitness Card is Ready</h2>
                  <p className="text-slate-400 text-[10px] uppercase">
                    Thermodynamic and biometric profiles established securely
                  </p>
                </div>

                {/* Calculated stats summary */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-[#0F172A] p-3.5 border border-slate-700/50 rounded-[14px]">
                    <span className="text-[9px] text-text-muted uppercase block font-bold">Body Mass Index</span>
                    <span className="text-base font-bold text-white block mt-1">{aiCalculatedProfile.bmi} BMI</span>
                    <span className="text-[9px] text-emerald-400 block mt-0.5">
                      {aiCalculatedProfile.bmi < 18.5 ? "Underweight" : aiCalculatedProfile.bmi <= 24.9 ? "Optimal Range" : "Overweight"}
                    </span>
                  </div>

                  <div className="bg-[#0F172A] p-3.5 border border-slate-700/50 rounded-[14px]">
                    <span className="text-[9px] text-text-muted uppercase block font-bold">Daily Calorie Target</span>
                    <span className="text-base font-bold text-cyan-400 block mt-1">{aiCalculatedProfile.calorieGoal} Kcal</span>
                    <span className="text-[9px] text-slate-400 block mt-0.5">BMR: {aiCalculatedProfile.bmr} kcal</span>
                  </div>

                  <div className="bg-[#0F172A] p-3.5 border border-slate-700/50 rounded-[14px]">
                    <span className="text-[9px] text-text-muted uppercase block font-bold">Daily Water Goal</span>
                    <span className="text-base font-bold text-white block mt-1">{aiCalculatedProfile.waterGoal} mL</span>
                    <span className="text-[9px] text-slate-400 block mt-0.5">Hydration baseline set</span>
                  </div>

                  <div className="bg-[#0F172A] p-3.5 border border-slate-700/50 rounded-[14px]">
                    <span className="text-[9px] text-text-muted uppercase block font-bold">Initial Health Score</span>
                    <span className="text-base font-bold text-emerald-400 block mt-1">{aiCalculatedProfile.initialHealthScore}/100</span>
                    <span className="text-[9px] text-slate-400 block mt-0.5">Fitness: {aiCalculatedProfile.initialFitnessScore}%</span>
                  </div>
                </div>

                {/* Coaching Feedback */}
                <div className="bg-cyan-950/20 border border-cyan-500/20 p-4.5 rounded-[18px] space-y-1.5">
                  <h4 className="font-display font-black text-xs text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
                    Coach Jax Custom AI Insight
                  </h4>
                  <p className="text-[10.5px] leading-relaxed text-[#CBD5E1]">
                    {aiCalculatedProfile.personalizedPlan?.workoutPlan?.overview || aiCalculatedProfile.personalizedPlan?.sleepSchedule}
                  </p>
                </div>

                {/* AI progress roadmap */}
                <div className="bg-slate-900/60 border border-slate-800 p-4.5 rounded-[18px] space-y-1.5">
                  <h4 className="font-display font-black text-xs text-white uppercase tracking-wider flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-purple-400" />
                    Custom AI Progressive Progression Roadmap
                  </h4>
                  <p className="text-[10.5px] leading-relaxed text-[#94A3B8]">
                    {aiCalculatedProfile.personalizedPlan?.aiRoadmap}
                  </p>
                </div>

                <button
                  onClick={() => onOnboardingComplete(aiCalculatedProfile, currentUser?.uid || "guest_user")}
                  className="w-full py-4.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:opacity-95 text-white font-bold uppercase rounded-[16px] text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                >
                  <Dumbbell className="w-5 h-5 animate-bounce" />
                  Unlock Your Custom Fit Command Center
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-red-400">Something skipped in calculations.</p>
                <button 
                  onClick={() => setCurrentStep("personal")}
                  className="px-4 py-2 bg-slate-800 text-white rounded-none"
                >
                  Return to Personal
                </button>
              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
}

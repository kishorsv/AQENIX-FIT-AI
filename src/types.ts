export interface UserProfile {
  name: string;
  age: number;
  weight: number; // in kg
  height: number; // in cm
  gender: string;
  fitnessGoal: string;
  fitnessLevel: string;
  equipment: string;
  daysPerWeek: number;
  xp: number;
  level: number;
  streak: number;
  waterIntake: number; // in ml
  waterGoal: number; // in ml
  caloriesConsumed: number;
  calorieGoal: number;
  proteinGoal: number; // in g
  carbsGoal: number; // in g
  fatsGoal: number; // in g
  weightHistory?: { day: string; weight: number }[];

  // PRD - Personal Information
  fullName?: string;
  username?: string;
  email?: string;
  dob?: string;
  mobileNumber?: string;
  country?: string;
  state?: string;
  city?: string;
  preferredLanguage?: string;
  timeZone?: string;

  // PRD - Body Measurements
  targetWeight?: number;
  bodyFatPct?: number;
  waistCircumference?: number;
  chestCircumference?: number;
  hipCircumference?: number;
  armCircumference?: number;
  thighCircumference?: number;

  // PRD - Fitness Assessment
  workoutPreference?: string;

  // PRD - Lifestyle Assessment
  occupation?: string;
  dailyActivityLevel?: string;
  stepsGoal?: number;
  wakeTime?: string;
  bedtime?: string;
  sleepHours?: number;
  smoking?: string;
  alcohol?: string;

  // PRD - Nutrition Assessment
  dietType?: string;
  allergies?: string;
  mealsPerDay?: number;
  preferredMealTimes?: string[];
  supplements?: string;

  // PRD - Calculated Metrics
  bmi?: number;
  bmr?: number;
  tdee?: number;
  initialFitnessScore?: number;
  initialHealthScore?: number;

  // Plans
  personalizedPlan?: {
    workoutPlan?: any;
    mealPlan?: any;
    waterIntakeSchedule?: string[];
    sleepSchedule?: string;
    dailyStepGoal?: number;
    aiRoadmap?: string;
  };
  onboardingComplete?: boolean;
}

export interface Exercise {
  id: string;
  name: string;
  targetMuscle: string; // e.g. "Chest", "Biceps", "Lats"
  secondaryMuscles?: string[];
  equipment: "Dumbbell" | "Barbell" | "Bodyweight" | "Cable" | "Machine";
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  instructions: string[];
  caloriesBurnedPerMin: number;
  coachingTips: string[];
  commonMistakes: string[];
  alternativeExercises?: string[];
}

export interface FoodItem {
  name: string;
  calories: number;
  protein: number; // in g
  carbs: number; // in g
  fats: number; // in g
  servingSize: string;
}

export interface LoggedFood {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  servingSize: string;
  servings: number;
  time: string; // e.g. "08:30 AM"
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  type: "reps" | "duration" | "distance" | "weight";
  target: number;
  current: number;
  unit: string;
  rewardXP: number;
  completed: boolean;
  category: "Push-ups" | "Squats" | "Plank" | "Running" | "Hydration";
}

export interface CommunityPost {
  id: string;
  username: string;
  avatar: string;
  content: string;
  likes: number;
  liked: boolean;
  comments: { id: string; username: string; text: string; time: string }[];
  time: string;
  tag?: string;
  image?: string;
}

export interface WorkoutPlanDay {
  dayName: string;
  focus: string;
  exercises: {
    name: string;
    sets: number;
    reps: string;
    rest: string;
    coachingTip: string;
    completed?: boolean;
  }[];
}

export interface WorkoutPlan {
  title: string;
  overview: string;
  days: WorkoutPlanDay[];
  recoveryTips: string;
}

export interface CalendarEvent {
  id: string;
  date: string; // YYYY-MM-DD format
  type: "scheduled" | "completed" | "rest";
  title: string;
  focus: string;
  duration?: number; // minutes
  calories?: number; // kcal
  exercises?: string[];
  notes?: string;
}

export interface WorkoutLogExercise {
  name: string;
  sets: number;
  reps: number;
  weight: number;
  volume: number;
}

export interface WorkoutLog {
  id: string;
  date: string;
  workoutName: string;
  exercises: WorkoutLogExercise[];
  totalVolume: number;
  notes?: string;
}

export interface ExerciseComment {
  id: string;
  exerciseId: string;
  userId: string;
  userName: string;
  commentText: string;
  createdAt: string;
  upvotesCount?: number;
  upvotedBy?: string[];
}



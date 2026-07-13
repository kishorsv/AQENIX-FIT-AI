import { Exercise } from "../types";

export const EXERCISES_DATABASE: Exercise[] = [
  {
    id: "ex_pushup",
    name: "Push-Up",
    targetMuscle: "Chest",
    secondaryMuscles: ["Shoulders", "Triceps", "Abs"],
    equipment: "Bodyweight",
    difficulty: "Beginner",
    instructions: [
      "Place your hands slightly wider than shoulder-width apart on the floor.",
      "Extend your legs backward so you are balanced on your hands and toes.",
      "Keep your body in a straight line from head to heels, bracing your core.",
      "Lower your chest toward the floor by bending your elbows.",
      "Push through your hands to return to the starting position."
    ],
    caloriesBurnedPerMin: 8,
    coachingTips: [
      "Keep your neck neutral and gaze slightly ahead of your hands.",
      "Do not let your lower back sag or your hips rise.",
      "Engage your glutes and abs to keep your spine straight."
    ],
    commonMistakes: [
      "Flaring elbows out too wide (elbows should be at a 45-degree angle).",
      "Sagging hips.",
      "Not using a full range of motion."
    ],
    alternativeExercises: ["Incline Push-Up", "Knee Push-Up", "Chest Press"]
  },
  {
    id: "ex_benchpress",
    name: "Barbell Bench Press",
    targetMuscle: "Chest",
    secondaryMuscles: ["Shoulders", "Triceps"],
    equipment: "Barbell",
    difficulty: "Intermediate",
    instructions: [
      "Lie flat on your back on a bench.",
      "Grip the barbell with hands slightly wider than shoulder-width.",
      "Unrack the bar and hold it directly over your chest with arms fully extended.",
      "Lower the bar slowly to your mid-chest.",
      "Push the bar back up powerfully to the starting position."
    ],
    caloriesBurnedPerMin: 10,
    coachingTips: [
      "Keep your feet flat on the floor to drive force upward.",
      "Squeeze your shoulder blades together to create a solid base on the bench.",
      "Control the bar down; don't bounce it off your ribs."
    ],
    commonMistakes: [
      "Lifting feet off the ground.",
      "Flaring elbows excessively.",
      "Bouncing the bar."
    ],
    alternativeExercises: ["Dumbbell Chest Press", "Chest Press Machine", "Push-Up"]
  },
  {
    id: "ex_squat",
    name: "Bodyweight Squat",
    targetMuscle: "Quads",
    secondaryMuscles: ["Glutes", "Hamstrings", "Calves"],
    equipment: "Bodyweight",
    difficulty: "Beginner",
    instructions: [
      "Stand with feet shoulder-width apart, toes pointed slightly outward.",
      "Keep your chest upright and core engaged.",
      "Push your hips back and bend your knees as if sitting in a chair.",
      "Lower yourself until your thighs are parallel to the floor.",
      "Push through your heels to stand back up."
    ],
    caloriesBurnedPerMin: 7,
    coachingTips: [
      "Keep your chest proud and avoid rounding your back.",
      "Your knees should track in line with your toes, not cave in.",
      "Ensure your weight is distributed through your heels and mid-foot."
    ],
    commonMistakes: [
      "Allowing knees to buckle inward.",
      "Lifting heels off the ground.",
      "Rounding the spine."
    ],
    alternativeExercises: ["Goblet Squat", "Leg Press", "Lunge"]
  },
  {
    id: "ex_barbellsquat",
    name: "Barbell Back Squat",
    targetMuscle: "Quads",
    secondaryMuscles: ["Glutes", "Hamstrings", "Core"],
    equipment: "Barbell",
    difficulty: "Advanced",
    instructions: [
      "Rest the barbell on your upper back / traps (not your neck).",
      "Stand with feet shoulder-width apart, toes slightly flared.",
      "Unrack the bar and take a step back.",
      "Lower your hips down and back, maintaining a flat spine, until thighs are below parallel.",
      "Drive back up to the starting position pushing through your feet."
    ],
    caloriesBurnedPerMin: 12,
    coachingTips: [
      "Inhale and brace your core tightly before lowering.",
      "Keep your elbows pulled down and back to keep a tight upper back.",
      "Look forward or slightly down; don't look straight up."
    ],
    commonMistakes: [
      "Leaning too far forward.",
      "Knees caving inward.",
      "Incomplete depth."
    ],
    alternativeExercises: ["Leg Press", "Front Squat", "Dumbbell Squat"]
  },
  {
    id: "ex_pullup",
    name: "Pull-Up",
    targetMuscle: "Lats",
    secondaryMuscles: ["Biceps", "Shoulders", "Upper Back"],
    equipment: "Bodyweight",
    difficulty: "Advanced",
    instructions: [
      "Grasp a pull-up bar with an overhand grip (palms facing away), hands wider than shoulder-width.",
      "Hang with arms fully extended (dead hang).",
      "Pull your body upward by drawing your elbows down toward your ribs.",
      "Continue pulling until your chin clears the bar.",
      "Lower yourself slowly back to the starting dead hang."
    ],
    caloriesBurnedPerMin: 9,
    coachingTips: [
      "Depress your shoulders (pull them down) before you initiate the pull.",
      "Avoid swinging your legs or using momentum (kipping).",
      "Lead with your chest toward the bar."
    ],
    commonMistakes: [
      "Using momentum/swinging.",
      "Not going all the way down.",
      "Shrugging shoulders up to ears."
    ],
    alternativeExercises: ["Lat Pulldown", "Assisted Pull-Up", "Inverted Row"]
  },
  {
    id: "ex_latpulldown",
    name: "Lat Pulldown",
    targetMuscle: "Lats",
    secondaryMuscles: ["Biceps", "Upper Back"],
    equipment: "Machine",
    difficulty: "Beginner",
    instructions: [
      "Sit at a lat pulldown station and adjust the knee pad.",
      "Grip the bar wider than shoulder-width, palms facing forward.",
      "Pull the bar down to your upper chest while leaning back slightly.",
      "Squeeze your shoulder blades together at the bottom.",
      "Extend your arms slowly to return to the top."
    ],
    caloriesBurnedPerMin: 7,
    coachingTips: [
      "Focus on pulling with your elbows, not your hands.",
      "Keep your shoulders depressed away from your ears.",
      "Control the weight on the way up."
    ],
    commonMistakes: [
      "Pulling the bar down behind the neck.",
      "Leaning back excessively to rock the weight.",
      "Letting the stack crash."
    ],
    alternativeExercises: ["Pull-Up", "Dumbbell Row", "Seated Cable Row"]
  },
  {
    id: "ex_dumbbellrow",
    name: "One-Arm Dumbbell Row",
    targetMuscle: "Lats",
    secondaryMuscles: ["Biceps", "Rear Delts", "Upper Back"],
    equipment: "Dumbbell",
    difficulty: "Intermediate",
    instructions: [
      "Place one knee and hand on a flat bench for support.",
      "Hold a dumbbell in your other hand, arm fully extended down.",
      "Keep your back flat and parallel to the bench.",
      "Row the dumbbell up toward your hip, keeping your elbow close to your side.",
      "Lower the dumbbell under control back to the start."
    ],
    caloriesBurnedPerMin: 8,
    coachingTips: [
      "Pull the dumbbell toward your hip crease, not your shoulder.",
      "Keep your core tight to prevent twisting your torso.",
      "Squeeze the lats at the peak of the movement."
    ],
    commonMistakes: [
      "Rounding the lower back.",
      "Using a jerking motion to lift the weight.",
      "Letting the shoulder drop too far at the bottom."
    ],
    alternativeExercises: ["Barbell Row", "Cable Row", "Pull-Up"]
  },
  {
    id: "ex_shoulderpress",
    name: "Dumbbell Shoulder Press",
    targetMuscle: "Shoulders",
    secondaryMuscles: ["Triceps", "Upper Chest"],
    equipment: "Dumbbell",
    difficulty: "Intermediate",
    instructions: [
      "Sit on an upright bench holding a dumbbell in each hand at shoulder level.",
      "Elbows should be bent at 90 degrees, palms facing forward.",
      "Press the weights straight up over your head until arms are locked.",
      "Lower the weights slowly back to shoulder height."
    ],
    caloriesBurnedPerMin: 8,
    coachingTips: [
      "Do not arch your lower back off the bench; keep your core tight.",
      "Keep your wrists stacked directly over your elbows.",
      "Avoid clicking the dumbbells together at the top."
    ],
    commonMistakes: [
      "Arching the back excessively.",
      "Flaring elbows excessively.",
      "Using leg drive on a seated press."
    ],
    alternativeExercises: ["Military Press", "Arnold Press", "Lateral Raise"]
  },
  {
    id: "ex_lateralraise",
    name: "Dumbbell Lateral Raise",
    targetMuscle: "Shoulders",
    secondaryMuscles: ["Traps"],
    equipment: "Dumbbell",
    difficulty: "Beginner",
    instructions: [
      "Stand tall holding dumbbells at your sides, palms facing inward.",
      "With a slight bend in your elbows, raise your arms out to the sides.",
      "Lift until your arms are parallel to the floor (shoulder height).",
      "Lower the weights slowly back to the starting position."
    ],
    caloriesBurnedPerMin: 5,
    coachingTips: [
      "Lead with your elbows, keeping your hands slightly below elbow height.",
      "Do not swing the body; stand rigid.",
      "Imagine pouring water out of pitchers at the top."
    ],
    commonMistakes: [
      "Swinging the weights.",
      "Lifting too heavy.",
      "Shrugging the shoulders up to ears."
    ],
    alternativeExercises: ["Cable Lateral Raise", "Shoulder Press", "Rear Delt Fly"]
  },
  {
    id: "ex_bicepcurl",
    name: "Dumbbell Bicep Curl",
    targetMuscle: "Biceps",
    secondaryMuscles: ["Forearms"],
    equipment: "Dumbbell",
    difficulty: "Beginner",
    instructions: [
      "Stand holding dumbbells at your sides, palms facing forward.",
      "Keep your elbows locked close to your chest/sides.",
      "Curl the weights up toward your shoulders by bending your elbows.",
      "Squeeze your biceps at the top.",
      "Slowly lower the weights back to the start."
    ],
    caloriesBurnedPerMin: 5,
    coachingTips: [
      "Keep your upper arms locked; do not swing your elbows forward.",
      "Squeeze your triceps at the bottom to ensure full extension.",
      "Focus on the eccentric (lowering) phase."
    ],
    commonMistakes: [
      "Swinging the hips to build momentum.",
      "Letting elbows drift forward (using shoulders).",
      "Partial repetitions."
    ],
    alternativeExercises: ["Barbell Curl", "Hammer Curl", "Cable Bicep Curl"]
  },
  {
    id: "ex_tricepextension",
    name: "Tricep Overhead Extension",
    targetMuscle: "Triceps",
    secondaryMuscles: ["Shoulders"],
    equipment: "Dumbbell",
    difficulty: "Beginner",
    instructions: [
      "Stand or sit holding a single dumbbell with both hands over your head.",
      "Keep your upper arms close to your ears and pointing straight up.",
      "Lower the weight behind your head by bending only your elbows.",
      "Extend your elbows to press the dumbbell back to the overhead position."
    ],
    caloriesBurnedPerMin: 5,
    coachingTips: [
      "Keep your elbows pointing forward, not flaring out to the sides.",
      "Keep your chest down and core braced to avoid arching your back.",
      "Ensure a full stretch in the triceps at the bottom."
    ],
    commonMistakes: [
      "Flaring elbows excessively.",
      "Arching the lower back.",
      "Using too heavy of a weight."
    ],
    alternativeExercises: ["Tricep Pushdown", "Dips", "Skull Crushers"]
  },
  {
    id: "ex_deadlift",
    name: "Barbell Deadlift",
    targetMuscle: "Hamstrings",
    secondaryMuscles: ["Glutes", "Lower Back", "Lats", "Traps", "Core"],
    equipment: "Barbell",
    difficulty: "Advanced",
    instructions: [
      "Stand with feet hip-width apart, shins about an inch from the bar.",
      "Hinge at your hips and bend your knees to grip the bar overhand.",
      "Flatten your back, pull your shoulders back, and engage your lats.",
      "Drive through your legs to lift the barbell, keeping it close to your shins.",
      "Lock out your hips and knees at the top, standing straight.",
      "Reverse the movement by hinging at the hips and lower under control."
    ],
    caloriesBurnedPerMin: 14,
    coachingTips: [
      "Keep the bar in contact with your legs throughout the lift.",
      "Think about 'pushing the floor away' with your feet rather than 'pulling' the bar.",
      "Brace your core as if preparing to take a punch."
    ],
    commonMistakes: [
      "Rounding the lower back (extremely dangerous).",
      "Letting the bar drift away from the legs.",
      "Shrugging or leaning back too far at the top lock-out."
    ],
    alternativeExercises: ["Romanian Deadlift", "Kettlebell Swing", "Leg Curl"]
  },
  {
    id: "ex_lunge",
    name: "Dumbbell Lunge",
    targetMuscle: "Quads",
    secondaryMuscles: ["Glutes", "Hamstrings", "Calves"],
    equipment: "Dumbbell",
    difficulty: "Intermediate",
    instructions: [
      "Stand tall holding dumbbells at your sides.",
      "Take a large step forward with one leg.",
      "Lower your hips until your rear knee is just above the floor, and front thigh is parallel.",
      "Ensure your front knee is stacked directly over your ankle.",
      "Push off your front foot to return to the starting stand."
    ],
    caloriesBurnedPerMin: 8,
    coachingTips: [
      "Keep your torso upright and chest open.",
      "Do not let your front knee drift past your toes.",
      "Focus on balance and step straight forward, not cross-legged."
    ],
    commonMistakes: [
      "Stepping on a tightrope (decreases balance; step on train tracks instead).",
      "Leaning forward too far.",
      "Letting the front knee collapse inward."
    ],
    alternativeExercises: ["Split Squat", "Bodyweight Squat", "Leg Press"]
  },
  {
    id: "ex_plank",
    name: "Forearm Plank",
    targetMuscle: "Abs",
    secondaryMuscles: ["Shoulders", "Core", "Glutes"],
    equipment: "Bodyweight",
    difficulty: "Beginner",
    instructions: [
      "Place your forearms on the floor, elbows aligned directly under shoulders.",
      "Extend your legs straight behind you, balanced on your toes.",
      "Hold your body in a straight line, squeezing your glutes and bracing your core.",
      "Maintain a neutral head position and hold for the target duration."
    ],
    caloriesBurnedPerMin: 4,
    coachingTips: [
      "Active shoulders: push through your forearms to avoid sinking.",
      "Draw your belly button inward toward your spine.",
      "Do not hold your breath; breathe deeply and stably."
    ],
    commonMistakes: [
      "Letting the lower back sag.",
      "Poking hips high into the air.",
      "Looking up (strains the neck)."
    ],
    alternativeExercises: ["Hanging Knee Raise", "Ab Wheel Rollout", "Russian Twist"]
  }
];

// Quick map to easily filter database by target muscle group
export const getExercisesByMuscle = (muscle: string) => {
  return EXERCISES_DATABASE.filter(
    (ex) =>
      ex.targetMuscle.toLowerCase() === muscle.toLowerCase() ||
      (ex.secondaryMuscles &&
        ex.secondaryMuscles.some((sm) => sm.toLowerCase() === muscle.toLowerCase()))
  );
};

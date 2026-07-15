import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type, ThinkingLevel, GenerateVideosOperation } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini client on the server
let ai: GoogleGenAI | null = null;
try {
  if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    console.log("Gemini API initialized successfully.");
  } else {
    console.warn("GEMINI_API_KEY is not defined. AI features will fallback to client-side rule engines.");
  }
} catch (error) {
  console.error("Failed to initialize Gemini API:", error);
}

// Helper to check AI availability and run queries
async function runGeminiQuery(prompt: string, systemInstruction?: string, jsonSchema?: any) {
  if (!ai) {
    throw new Error("Gemini AI integration is not active or API key is missing.");
  }
  
  const config: any = {};
  if (systemInstruction) {
    config.systemInstruction = systemInstruction;
  }
  if (jsonSchema) {
    config.responseMimeType = "application/json";
    config.responseSchema = jsonSchema;
  }

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: prompt,
    config,
  });

  return response.text;
}

// API Routes

// 1. Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    aiEnabled: !!ai,
  });
});

// 1.5 Biometric recommendations diagnostic
app.post("/api/gemini/recommendations", async (req, res) => {
  try {
    const { metrics, scores, overallScore } = req.body;
    
    const prompt = `Perform a comprehensive fitness diagnostic based on the user's current day biometric logs:
    
    Overall Fitness Score: ${overallScore}%
    
    Biometric Logs:
    - Water Intake: ${metrics.waterIntake} Liters (Score: ${scores.water}%)
    - Workout Completion: ${metrics.workoutDuration} minutes (Score: ${scores.workout}%)
    - Daily Steps: ${metrics.steps} steps (Score: ${scores.steps}%)
    - Calories Consumed: ${metrics.calories} kcal vs Target: ${metrics.calorieGoal} kcal (Score: ${scores.calories}%)
    - Protein Intake: ${metrics.protein}g vs Target: ${metrics.proteinGoal}g (Score: ${scores.protein}%)
    - Sleep Duration: ${metrics.sleep} Hours (Score: ${scores.sleep}%)
    - Exercise Streak: ${metrics.streak} Days (Score: ${scores.streak}%)
    - Running Distance: ${metrics.runningDistance} km (Score: ${scores.running}%)
    - Current Weight: ${metrics.currentWeight} kg vs Target: ${metrics.targetWeight} kg (Initial: ${metrics.initialWeight} kg) (Score: ${scores.bodyWeight}%)
    
    Please provide:
    1. A warm, motivational 2-sentence summary of their overall progress and current biometrics.
    2. Specific, hyper-actionable, scientific tips (one short bullet point each) focusing on the lowest-scoring categories (<80%). Avoid generic advice; give exact nutritional or workout adjustments.
    3. An encouraging sign-off.
    
    Respond in JSON format according to this structure.`;

    const systemInstruction = 
      "You are Coach Jax, the chief sports physiologist and AI trainer at Ayqenix Fit AI. " +
      "Analyze fitness bio-telemetry with clinical precision and friendly coaching motivation.";

    const schema = {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING },
        tips: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              category: { type: Type.STRING },
              tip: { type: Type.STRING },
              priority: { type: Type.STRING, description: "High, Medium, or Low" }
            },
            required: ["category", "tip", "priority"]
          }
        },
        signOff: { type: Type.STRING }
      },
      required: ["summary", "tips", "signOff"]
    };

    if (ai) {
      const aiResponseText = await runGeminiQuery(prompt, systemInstruction, schema);
      const recommendations = JSON.parse(aiResponseText);
      res.json(recommendations);
    } else {
      throw new Error("No API Key configured - Fallback to Local Diagnostic Engine");
    }
  } catch (err: any) {
    const { scores, metrics } = req.body;
    const tips: any[] = [];
    
    if (scores.water < 80) {
      tips.push({
        category: "Water Intake",
        tip: `Logged ${metrics.waterIntake}L out of 3.5L target. Hydrate with 3-4 glasses over the next few hours to elevate cell hydration.`,
        priority: "High"
      });
    }
    if (scores.workout < 80) {
      tips.push({
        category: "Workout Completion",
        tip: `Logged ${metrics.workoutDuration}m of 60m. Consider a quick 15-minute resistance finisher or isometric abs sequence.`,
        priority: "High"
      });
    }
    if (scores.steps < 80) {
      tips.push({
        category: "Daily Steps",
        tip: `Steps stand at ${metrics.steps.toLocaleString()} / 10,000. Take a 15-minute brisk walk to secure compliance.`,
        priority: "Medium"
      });
    }
    if (scores.calories < 80) {
      const ratio = metrics.calories / metrics.calorieGoal;
      if (ratio < 0.6) {
        tips.push({
          category: "Calorie Intake",
          tip: `Energy intake (${metrics.calories} kcal) is far below your ${metrics.calorieGoal} kcal target. Support metabolism with clean fats or complex carbs.`,
          priority: "Medium"
        });
      } else {
        tips.push({
          category: "Calorie Intake",
          tip: `Energy intake (${metrics.calories} kcal) is above target. Prioritize lean fibrous greens and protein for the next meal.`,
          priority: "Medium"
        });
      }
    }
    if (scores.protein < 80) {
      tips.push({
        category: "Protein Intake",
        tip: `Protein stands at ${metrics.protein}g / ${metrics.proteinGoal}g. Supplement with whey isolate, 150g greek yogurt, or tofu/tempeh.`,
        priority: "High"
      });
    }
    if (scores.sleep < 80) {
      tips.push({
        category: "Sleep",
        tip: `Logged ${metrics.sleep} hours. Set a dark wind-down routine tonight. Limit blue-light exposure 1 hour before sleeping.`,
        priority: "Medium"
      });
    }
    if (scores.running < 80) {
      tips.push({
        category: "Running / Cardio",
        tip: `Running is at ${metrics.runningDistance} km of 5 km. A brief steady-state jogging interval can satisfy this metabolic trigger.`,
        priority: "Low"
      });
    }
    if (scores.bodyWeight < 80) {
      tips.push({
        category: "Body Progress",
        tip: `Current weight (${metrics.currentWeight} kg) is offset from target (${metrics.targetWeight} kg). Maintain clean calorie pacing.`,
        priority: "Low"
      });
    }

    if (tips.length === 0) {
      tips.push({
        category: "Peak Condition",
        tip: "Exceptional discipline! You are checking off every bio-target. Keep this consistency rolling!",
        priority: "Low"
      });
    }

    res.json({
      summary: `You have registered a solid Overall Fitness Score of ${req.body.overallScore}%. Your body mechanics are highly responsive, but minor changes can secure full thermodynamic peak performance.`,
      tips: tips.slice(0, 3),
      signOff: "Keep dialing in your percentages, Kishor. Let's conquer the rest of this session!"
    });
  }
});

// 2. Chatbot proxy endpoint
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { message, history, useSearchGrounding, useHighThinking } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const systemInstruction = 
      "You are Coach Jax, a passionate, knowledgeable, and supportive AI personal trainer and sports nutritionist at Ayqenix Fit AI. " +
      "Provide highly professional, personalized, and scientific health and fitness advice. " +
      "Keep answers motivating, concise, and structured with clean bullet points. " +
      "If the user asks about an exercise, describe the proper form and key muscles. " +
      "If they ask about nutrition, focus on balanced macros and hydration.";

    // Format chat history for simple context
    let formattedPrompt = "";
    if (history && Array.isArray(history)) {
      history.forEach((h: any) => {
        const sender = h.role === "user" || h.role === "model" ? (h.role === "user" ? "User" : "Coach Jax") : "User";
        formattedPrompt += `${sender}: ${h.content}\n`;
      });
    }
    formattedPrompt += `User: ${message}\nCoach Jax:`;

    if (!ai) {
      throw new Error("Gemini AI integration is not active or API key is missing.");
    }

    // Determine model and configurations
    let model = "gemini-3.5-flash";
    const config: any = {
      systemInstruction
    };

    if (useHighThinking) {
      model = "gemini-3.1-pro-preview";
      config.thinkingConfig = {
        thinkingLevel: ThinkingLevel.HIGH
      };
      // Do NOT set maxOutputTokens for thinking mode
    }

    if (useSearchGrounding) {
      config.tools = [{ googleSearch: {} }];
    }

    const response = await ai.models.generateContent({
      model,
      contents: formattedPrompt,
      config
    });

    const aiResponseText = response.text || "";

    // Extract grounding sources if search was active
    let groundingSources: any[] = [];
    if (useSearchGrounding) {
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (chunks) {
        groundingSources = chunks
          .map((c: any) => ({
            title: c.web?.title || c.web?.uri || "Search Reference",
            uri: c.web?.uri
          }))
          .filter((s: any) => s.uri);
      }
    }

    res.json({ response: aiResponseText, groundingSources });
  } catch (err: any) {
    console.error("Error in /api/gemini/chat:", err);
    res.status(500).json({ error: err.message || "Failed to communicate with AI Coach" });
  }
});

// 3. Generate Personalized Workout Plan
app.post("/api/gemini/workout", async (req, res) => {
  try {
    const { goal, fitnessLevel, equipment, daysPerWeek, age, weight, height } = req.body;
    
    const prompt = `Generate a comprehensive ${daysPerWeek}-day/week workout plan for a user with the following profile:
    - Goal: ${goal || "General Fitness / Muscle Building"}
    - Fitness Level: ${fitnessLevel || "Intermediate"}
    - Available Equipment: ${equipment || "Full Gym"}
    - Age: ${age || "28"}
    - Weight: ${weight || "75"} kg
    - Height: ${height || "175"} cm
    
    Structure the response in a highly professional, detailed fitness routine format. Make sure to detail:
    1. Overall training philosophy & focus
    2. Exercises, sets, repetitions, and intensity/tips for each workout day
    3. Proper rest and recovery guidelines.`;

    const systemInstruction = 
      "You are a world-class certified strength and conditioning specialist (CSCS) at Ayqenix Fit AI. " +
      "Design safe, highly effective workout splits. Use specific exercises, precise set/rep ranges, and rest periods.";

    const schema = {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        overview: { type: Type.STRING },
        days: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              dayName: { type: Type.STRING, description: "e.g., Day 1: Upper Body Push" },
              focus: { type: Type.STRING },
              exercises: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    sets: { type: Type.INTEGER },
                    reps: { type: Type.STRING, description: "e.g., 8-10, or 45s work" },
                    rest: { type: Type.STRING, description: "e.g., 90 seconds" },
                    coachingTip: { type: Type.STRING },
                  },
                  required: ["name", "sets", "reps", "coachingTip"],
                },
              },
            },
            required: ["dayName", "focus", "exercises"],
          },
        },
        recoveryTips: { type: Type.STRING },
      },
      required: ["title", "overview", "days", "recoveryTips"],
    };

    const aiResponseText = await runGeminiQuery(prompt, systemInstruction, schema);
    if (!aiResponseText) {
      return res.status(500).json({ error: "Empty response from Gemini" });
    }
    
    const workoutPlan = JSON.parse(aiResponseText);
    res.json(workoutPlan);
  } catch (err: any) {
    console.error("Error in /api/gemini/workout:", err);
    res.status(500).json({ error: err.message || "Failed to generate workout plan" });
  }
});

// 4. Generate Recipes or Nutrition Plan
app.post("/api/gemini/nutrition", async (req, res) => {
  try {
    const { goal, dietType, allergies, targetCalories, weight, height } = req.body;
    
    const prompt = `Create a custom daily nutrition meal guide and recipe suggestion with:
    - Fitness Goal: ${goal || "Muscle Gain"}
    - Dietary Strategy: ${dietType || "High Protein / Vegetarian"}
    - Food Allergies/Exclusions: ${allergies || "None"}
    - Target Caloric Intake: ${targetCalories || "2400"} kcal
    - Weight: ${weight || "75"} kg, Height: ${height || "175"} cm
    
    Provide meal recommendations for Breakfast, Lunch, Snack, and Dinner, including target macros and water intake advice.`;

    const systemInstruction = 
      "You are a clinical sports dietitian at Ayqenix Fit AI. Create precise meal guides with realistic options " +
      "(including healthy Indian dietary options like Dal, Paneer, Roti, Oats, Chicken breast, etc.). Ensure calories and macros sum up closely to the target.";

    const schema = {
      type: Type.OBJECT,
      properties: {
        dailyCalories: { type: Type.INTEGER },
        macros: {
          type: Type.OBJECT,
          properties: {
            protein: { type: Type.STRING, description: "Protein in grams" },
            carbs: { type: Type.STRING, description: "Carbohydrates in grams" },
            fats: { type: Type.STRING, description: "Fats in grams" },
          },
          required: ["protein", "carbs", "fats"],
        },
        meals: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              type: { type: Type.STRING, description: "Breakfast, Lunch, Snack, or Dinner" },
              title: { type: Type.STRING, description: "Meal name" },
              ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
              instructions: { type: Type.STRING, description: "Quick prep instructions" },
              macros: { type: Type.STRING, description: "Approximate macros for this meal" },
            },
            required: ["type", "title", "ingredients", "instructions"],
          },
        },
        hydrationTips: { type: Type.STRING },
      },
      required: ["dailyCalories", "macros", "meals", "hydrationTips"],
    };

    const aiResponseText = await runGeminiQuery(prompt, systemInstruction, schema);
    if (!aiResponseText) {
      return res.status(500).json({ error: "Empty response from Gemini" });
    }
    
    const nutritionPlan = JSON.parse(aiResponseText);
    res.json(nutritionPlan);
  } catch (err: any) {
    console.error("Error in /api/gemini/nutrition:", err);
    res.status(500).json({ error: err.message || "Failed to generate diet plan" });
  }
});

// 5. Unified User Onboarding Assessment & Plan Generation
app.post("/api/gemini/analyze-onboarding", async (req, res) => {
  try {
    const profile = req.body;
    
    const prompt = `Perform a world-class AI athletic assessment and personalized program generation for:
    User Profile:
    - Name: ${profile.fullName || profile.name}
    - Age: ${profile.age}
    - Gender: ${profile.gender}
    - Height: ${profile.height} cm, Weight: ${profile.weight} kg, Target Weight: ${profile.targetWeight} kg
    - Fitness Goal: ${profile.fitnessGoal}
    - Experience: ${profile.fitnessLevel}
    - Workout Preference: ${profile.workoutPreference || "Gym"}
    - Equipment: ${profile.equipment}
    - Daily Activity: ${profile.dailyActivityLevel}, Steps: ${profile.steps || 5000}
    - Sleep Hours: ${profile.sleepHours || 7}, Wake Time: ${profile.wakeTime || "06:00 AM"}, Bedtime: ${profile.bedtime || "10:00 PM"}
    - Diet Type: ${profile.dietType}, Allergies: ${profile.allergies || "None"}, Meals: ${profile.mealsPerDay || 3}
    
    Please generate:
    1. A detailed Daily Workout Plan (with specific exercises, sets, reps, and coaching notes matching their goal & equipment).
    2. A Weekly Workout Split description.
    3. A 3-Month Progress Roadmap milestones.
    4. A daily Meal Plan (specific recipe ideas for Breakfast, Lunch, Snacks, Dinner tailored to their diet type & calorie/macro target).
    5. Daily water intake schedule.
    6. Sleep hygiene advice.
    7. Personalised coaching feedback.
    
    Provide your response as a structured JSON object matching the requested schema.`;

    const systemInstruction = 
      "You are the Lead Sports Scientist and Nutritionist of Ayqenix Fit AI. " +
      "Design personalized physical and metabolic progression profiles with scientific specificity and motivational coaching.";

    const schema = {
      type: Type.OBJECT,
      properties: {
        workoutPlan: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            overview: { type: Type.STRING },
            days: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  dayName: { type: Type.STRING },
                  focus: { type: Type.STRING },
                  exercises: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        sets: { type: Type.INTEGER },
                        reps: { type: Type.STRING },
                        coachingTip: { type: Type.STRING }
                      },
                      required: ["name", "sets", "reps", "coachingTip"]
                    }
                  }
                },
                required: ["dayName", "focus", "exercises"]
              }
            }
          },
          required: ["title", "overview", "days"]
        },
        mealPlan: {
          type: Type.OBJECT,
          properties: {
            dailyCalories: { type: Type.INTEGER },
            macros: {
              type: Type.OBJECT,
              properties: {
                protein: { type: Type.STRING },
                carbs: { type: Type.STRING },
                fats: { type: Type.STRING }
              },
              required: ["protein", "carbs", "fats"]
            },
            meals: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING },
                  title: { type: Type.STRING },
                  ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
                  instructions: { type: Type.STRING },
                  macros: { type: Type.STRING }
                },
                required: ["type", "title", "ingredients", "instructions"]
              }
            }
          },
          required: ["dailyCalories", "macros", "meals"]
        },
        waterIntakeSchedule: { type: Type.ARRAY, items: { type: Type.STRING } },
        sleepScheduleAdvice: { type: Type.STRING },
        aiRoadmap: { type: Type.STRING },
        coachingFeedback: { type: Type.STRING }
      },
      required: ["workoutPlan", "mealPlan", "waterIntakeSchedule", "sleepScheduleAdvice", "aiRoadmap", "coachingFeedback"]
    };

    if (ai) {
      const aiResponseText = await runGeminiQuery(prompt, systemInstruction, schema);
      res.json(JSON.parse(aiResponseText));
    } else {
      throw new Error("No API Key configured - fallback to local generation");
    }
  } catch (err: any) {
    console.warn("Fallback to local onboarding analytics generation engine:", err.message);
    const profile = req.body;
    
    // Algorithmic fallback to match PRD calculated metrics exactly
    const weight = Number(profile.weight) || 75;
    const height = Number(profile.height) || 175;
    const age = Number(profile.age) || 26;
    const gender = profile.gender || "Male";
    
    const bmi = Number((weight / ((height / 100) ** 2)).toFixed(1));
    let bmr = Math.round(10 * weight + 6.25 * height - 5 * age);
    if (gender === "Male") {
      bmr += 5;
    } else {
      bmr -= 161;
    }

    let multiplier = 1.375;
    if (profile.dailyActivityLevel?.includes("Sedentary")) multiplier = 1.2;
    if (profile.dailyActivityLevel?.includes("Lightly")) multiplier = 1.375;
    if (profile.dailyActivityLevel?.includes("Moderately")) multiplier = 1.55;
    if (profile.dailyActivityLevel?.includes("Very")) multiplier = 1.725;
    if (profile.dailyActivityLevel?.includes("Extra")) multiplier = 1.9;

    const tdee = Math.round(bmr * multiplier);

    let calGoal = tdee;
    if (profile.fitnessGoal?.includes("Muscle") || profile.fitnessGoal?.includes("Strength")) {
      calGoal += 300;
    } else if (profile.fitnessGoal?.includes("Weight") || profile.fitnessGoal?.includes("Fat")) {
      calGoal -= 500;
    }
    calGoal = Math.max(calGoal, 1200);

    const proteinGoal = Math.round(profile.fitnessGoal?.includes("Muscle") ? weight * 2.2 : weight * 1.8);
    const fatGoal = Math.round((calGoal * 0.25) / 9);
    const carbsGoal = Math.round((calGoal - (proteinGoal * 4 + fatGoal * 9)) / 4);

    const waterGoal = Math.round(3000 + (weight > 80 ? 500 : 0));

    res.json({
      workoutPlan: {
        title: `${profile.fitnessGoal} Progressive Split`,
        overview: `A personalized plan structured for ${profile.fitnessLevel || "Intermediate"} athletes focusing on ${profile.fitnessGoal}. Targeting ${profile.workoutPreference || "Gym"} sessions with ${profile.equipment || "Full Gym"}.`,
        days: [
          {
            dayName: "Day 1: Primary Target Focus",
            focus: "Power & Hypertrophy Triggering",
            exercises: [
              { name: profile.fitnessGoal?.includes("Muscle") ? "Incline Dumbbell Press" : "Barbell Squats", sets: 4, reps: "8-12", coachingTip: "Control the eccentric phase for 3 seconds." },
              { name: "Romanian Deadlifts", sets: 3, reps: "10-12", coachingTip: "Keep back neutral, feel the stretch in hamstrings." },
              { name: "Cable Lateral Raises", sets: 4, reps: "12-15", coachingTip: "Lean slightly forward to target side delts optimally." }
            ]
          },
          {
            dayName: "Day 2: Posterior Progression",
            focus: "Spinal Health & Pulling Mechanics",
            exercises: [
              { name: "Lat Pulldowns / Pull-ups", sets: 4, reps: "10-12", coachingTip: "Engage lats, drive elbows down to hips." },
              { name: "Seated Cable Rows", sets: 3, reps: "10-12", coachingTip: "Squeeze shoulder blades for 1 second at peak contraction." },
              { name: "Face Pulls", sets: 4, reps: "15", coachingTip: "Focus on rotator cuff external rotation." }
            ]
          }
        ]
      },
      mealPlan: {
        dailyCalories: calGoal,
        macros: {
          protein: `${proteinGoal}g`,
          carbs: `${carbsGoal}g`,
          fats: `${fatGoal}g`
        },
        meals: [
          {
            type: "Breakfast",
            title: profile.dietType === "Non-Vegetarian" ? "Egg White Omelette with Oats" : "High-Protein Chia & Oats pudding",
            ingredients: ["Oats (50g)", "Protein Isolate (1 scoop)", "Banana", "Almonds"],
            instructions: "Mix oats with water or skimmed milk, boil, stir in whey protein and top with banana.",
            macros: "450 kcal | 35g Protein | 55g Carbs | 10g Fats"
          },
          {
            type: "Lunch",
            title: profile.dietType === "Non-Vegetarian" ? "Grilled Chicken, Rice & Salad" : "Tofu Paneer Stir Fry with Brown Rice",
            ingredients: ["Paneer/Tofu (150g)", "Brown Rice (100g cooked)", "Mixed Bell Peppers", "Broccoli"],
            instructions: "Sauté tofu/paneer with bell peppers, steam broccoli, and serve alongside brown rice.",
            macros: "650 kcal | 40g Protein | 75g Carbs | 15g Fats"
          },
          {
            type: "Dinner",
            title: "Baked Lentil & Broccoli Bowl",
            ingredients: ["Lentils (1 cup cooked)", "Olive Oil (1 tsp)", "Garlic", "Spiced Tofu cubes"],
            instructions: "Roast seasoned broccoli, combine with cooked yellow lentils, stir in spices and tofu.",
            macros: "550 kcal | 30g Protein | 60g Carbs | 12g Fats"
          }
        ]
      },
      waterIntakeSchedule: [
        "07:00 AM: 500 mL wake-up dynamic hydration",
        "11:00 AM: 500 mL metabolic acceleration glass",
        "02:00 PM: 500 mL pre-workout/midday cellular saturation",
        "05:00 PM: 500 mL stamina recovery",
        "08:00 PM: 500 mL post-dinner accompanying sip"
      ],
      sleepScheduleAdvice: `Circadian recommendation: Settle at ${profile.bedtime || "10:00 PM"}, wake at ${profile.wakeTime || "06:00 AM"}. Maintaining a consistent window stabilizes hormone secretion, optimising muscle recovery and fat oxidation cycles.`,
      aiRoadmap: `Month 1: Metabolic Adaptations & Neuromuscular Coordination. Month 2: Strength Base Hypertrophy & Density Increments. Month 3: Caloric Rebalancing, Muscle Definition & Peak Bio-telemetry Alignment.`,
      coachingFeedback: `Excellent baselines, ${profile.fullName || "Athlete"}. Based on your BMI of ${bmi} and TDEE of ${tdee} kcal, we have configured a customized ${calGoal} kcal thermodynamic profile. Stick to the meal splits and checking off steps daily!`
    });
  }
});

// 6. Image Generation Endpoint
app.post("/api/gemini/generate-image", async (req, res) => {
  try {
    const { prompt, model, aspectRatio, imageSize } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }
    if (!ai) {
      throw new Error("Gemini AI integration is not active or API key is missing.");
    }

    // Supported aspect ratios in the model: "1:1", "3:4", "4:3", "9:16", "16:9"
    // If user asked for non-standard, map them safely
    let selectedRatio = aspectRatio || "1:1";
    if (selectedRatio === "21:9") selectedRatio = "16:9";
    if (selectedRatio === "2:3") selectedRatio = "3:4";
    if (selectedRatio === "3:2") selectedRatio = "4:3";

    const response = await ai.models.generateContent({
      model: model || "gemini-3.1-flash-image-preview",
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: selectedRatio,
          imageSize: imageSize || "1K"
        }
      }
    });

    let base64Image = "";
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          base64Image = part.inlineData.data;
          break;
        }
      }
    }

    if (!base64Image) {
      throw new Error("No image data returned from Gemini.");
    }

    res.json({ imageUrl: `data:image/png;base64,${base64Image}` });
  } catch (err: any) {
    console.error("Error in generate-image:", err);
    res.status(500).json({ error: err.message || "Failed to generate image" });
  }
});

// 7. Video Generation Endpoint (Veo)
app.post("/api/gemini/generate-video", async (req, res) => {
  try {
    const { prompt, imageBytes, mimeType, aspectRatio, resolution } = req.body;
    if (!ai) {
      throw new Error("Gemini AI integration is not active or API key is missing.");
    }

    const config: any = {
      numberOfVideos: 1,
      resolution: resolution || "720p",
      aspectRatio: aspectRatio || "16:9"
    };

    const generateParams: any = {
      model: "veo-3.1-fast-generate-preview",
      config
    };

    if (prompt) {
      generateParams.prompt = prompt;
    }

    if (imageBytes) {
      // Remove data url prefix if present
      let cleanedBytes = imageBytes;
      let detectedMime = mimeType || "image/png";
      if (imageBytes.startsWith("data:")) {
        const matches = imageBytes.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.*)$/);
        if (matches && matches.length === 3) {
          detectedMime = matches[1];
          cleanedBytes = matches[2];
        }
      }
      generateParams.image = {
        imageBytes: cleanedBytes,
        mimeType: detectedMime
      };
    }

    const operation = await ai.models.generateVideos(generateParams);
    res.json({ operationName: operation.name });
  } catch (err: any) {
    console.error("Error starting video generation:", err);
    res.status(500).json({ error: err.message || "Failed to start video generation" });
  }
});

// 8. Video Status Endpoint
app.post("/api/gemini/video-status", async (req, res) => {
  try {
    const { operationName } = req.body;
    if (!operationName) {
      return res.status(400).json({ error: "operationName is required" });
    }
    if (!ai) {
      throw new Error("Gemini AI integration is not active or API key is missing.");
    }

    const op = new GenerateVideosOperation();
    op.name = operationName;
    const updated = await ai.operations.getVideosOperation({ operation: op });
    res.json({
      done: updated.done,
      response: updated.response,
      error: updated.error
    });
  } catch (err: any) {
    console.error("Error polling video status:", err);
    res.status(500).json({ error: err.message || "Failed to get video status" });
  }
});

// 9. Video Download & Proxy Endpoint
app.post("/api/gemini/video-download", async (req, res) => {
  try {
    const { operationName } = req.body;
    if (!operationName) {
      return res.status(400).json({ error: "operationName is required" });
    }
    if (!ai) {
      throw new Error("Gemini AI integration is not active or API key is missing.");
    }

    const op = new GenerateVideosOperation();
    op.name = operationName;
    const updated = await ai.operations.getVideosOperation({ operation: op });
    const uri = updated.response?.generatedVideos?.[0]?.video?.uri;
    if (!uri) {
      return res.status(404).json({ error: "Video URI is not ready yet." });
    }

    const videoRes = await fetch(uri, {
      headers: { "x-goog-api-key": process.env.GEMINI_API_KEY! },
    });

    if (!videoRes.ok) {
      throw new Error(`Failed to download video from Google servers: ${videoRes.statusText}`);
    }

    const buffer = await videoRes.arrayBuffer();
    res.setHeader("Content-Type", "video/mp4");
    res.send(Buffer.from(buffer));
  } catch (err: any) {
    console.error("Error downloading video:", err);
    res.status(500).json({ error: err.message || "Failed to download video" });
  }
});

// 10. Smart Plate AI Meal Scanner Endpoint
app.post("/api/gemini/analyze-meal", async (req, res) => {
  try {
    const { imageBytes, mimeType } = req.body;
    if (!imageBytes) {
      return res.status(400).json({ error: "Image data is required" });
    }
    if (!ai) {
      throw new Error("Gemini AI integration is not active or API key is missing.");
    }

    // Clean base64 data prefix if present
    let cleanedBytes = imageBytes;
    let detectedMime = mimeType || "image/png";
    if (imageBytes.startsWith("data:")) {
      const matches = imageBytes.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.*)$/);
      if (matches && matches.length === 3) {
        detectedMime = matches[1];
        cleanedBytes = matches[2];
      }
    }

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        mealName: { type: Type.STRING },
        calories: { type: Type.INTEGER },
        protein: { type: Type.INTEGER },
        carbs: { type: Type.INTEGER },
        fats: { type: Type.INTEGER },
        fiber: { type: Type.INTEGER },
        items: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        },
        confidence: { type: Type.INTEGER }
      },
      required: ["mealName", "calories", "protein", "carbs", "fats", "fiber", "items", "confidence"]
    };

    const prompt = "Analyze this meal photo. Estimate its name, total calories (kcal), protein (g), carbs (g), fats (g), fiber (g), separate ingredients/items seen, and your confidence score (1-100%). Be realistic and precise based on visual proportions.";

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          inlineData: {
            data: cleanedBytes,
            mimeType: detectedMime
          }
        },
        prompt
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema
      }
    });

    const aiText = response.text || "{}";
    const result = JSON.parse(aiText);
    res.json(result);
  } catch (err: any) {
    console.error("Error in analyze-meal:", err);
    res.status(500).json({ error: err.message || "Failed to analyze meal image" });
  }
});

// Start server
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Vite middleware for development
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware integrated.");
  } else {
    // Production serving
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});

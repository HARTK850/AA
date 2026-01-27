import { GoogleGenAI, Type } from "@google/genai";
import { Difficulty, MathProblem, Topic, UserStats } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Helper to generate a math problem
export const generateMathProblem = async (topic: Topic, difficulty: Difficulty): Promise<MathProblem | null> => {
  if (!apiKey) {
    console.error("API Key is missing");
    return null;
  }

  const prompt = `Create a math problem for a child. 
  Topic: ${topic}. 
  Difficulty: ${difficulty}. 
  Language: Hebrew.
  Return a JSON object with:
  - question (The math question text)
  - options (Array of 4 possible answers as strings)
  - correctAnswer (The correct answer string, must match one option)
  - explanation (A short, simple explanation in Hebrew of why it is correct)
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            options: { type: Type.ARRAY, items: { type: Type.STRING } },
            correctAnswer: { type: Type.STRING },
            explanation: { type: Type.STRING },
          },
          required: ["question", "options", "correctAnswer", "explanation"],
        },
      },
    });

    const text = response.text;
    if (!text) return null;
    
    const data = JSON.parse(text);
    return {
      ...data,
      topic,
      difficulty
    };
  } catch (error) {
    console.error("Error generating math problem:", error);
    // Fallback problem if API fails
    return {
      question: "כמה זה 5 + 5?",
      options: ["10", "12", "8", "15"],
      correctAnswer: "10",
      explanation: "אם מחברים חמש אצבעות לעוד חמש אצבעות, מקבלים עשר.",
      topic: Topic.ADDITION,
      difficulty: Difficulty.BEGINNER
    };
  }
};

// Helper for the AI Tutor chat
export const getTutorResponse = async (message: string, history: {role: string, parts: {text: string}[]}[]): Promise<string> => {
    if (!apiKey) return "אנא הגדר מפתח API כדי לשוחח איתי.";

    try {
        const chat = ai.chats.create({
            model: "gemini-3-flash-preview",
            history: history,
            config: {
                systemInstruction: `You are 'Numbery' (מספרי), a friendly, encouraging, and funny math tutor robot for kids. 
                Speak in Hebrew. Keep answers short, visual, and simple. Use emojis. 
                Never give the answer directly to a homework problem, guide them to it. 
                If the user answers correctly, celebrate with them.`,
            }
        });

        const result = await chat.sendMessage({ message });
        return result.text || "מצטער, הייתה לי בעיה להבין. נסה שוב?";
    } catch (e) {
        console.error(e);
        return "אופס! נתקלתי בבעיה קטנה. בוא ננסה שוב.";
    }
}

// New: Analyze User Progress
export const generatePersonalizedAnalysis = async (stats: UserStats): Promise<string> => {
    if (!apiKey) return "לא ניתן להתחבר ל-AI כרגע.";

    // Convert stats to readable summary for the AI
    const summary = Object.entries(stats.topicPerformance).map(([topic, data]) => {
        const percent = data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0;
        return `${topic}: ${percent}% success rate (${data.correct}/${data.total})`;
    }).join('\n');

    const prompt = `Analyze this student's math progress and give a short, encouraging report in Hebrew addressed to the child.
    Identify their strongest topic and their weakest topic.
    Suggest what they should practice next.
    Use emojis.
    
    Stats:
    Level: ${stats.level}
    XP: ${stats.xp}
    ${summary}
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: prompt,
        });
        return response.text || "לא הצלחתי לנתח את הנתונים כרגע.";
    } catch (e) {
        return "שגיאה בניתוח הנתונים.";
    }
};
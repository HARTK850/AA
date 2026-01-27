import { GoogleGenAI, Type } from "@google/genai";
import { Difficulty, MathProblem, Topic, UserStats } from "../types";

// Safely access process.env without crashing in browser environments
const getApiKey = () => {
  try {
    if (typeof process !== 'undefined' && process.env && process.env.API_KEY) {
      return process.env.API_KEY;
    }
  } catch (e) {
    // Ignore error if process is not defined
  }
  return '';
};

// Lazy initialization of AI client
let aiClient: GoogleGenAI | null = null;

const getAiClient = () => {
  if (aiClient) return aiClient;
  
  const apiKey = getApiKey();
  if (!apiKey) {
    console.warn("No API key found. Using fallback mode.");
    return null;
  }
  
  try {
    aiClient = new GoogleGenAI({ apiKey });
    return aiClient;
  } catch (error) {
    console.error("Failed to initialize GoogleGenAI:", error);
    return null;
  }
};

const getFallbackProblem = (topic: Topic): MathProblem => {
    const num1 = Math.floor(Math.random() * 10) + 1;
    const num2 = Math.floor(Math.random() * 10) + 1;
    
    // Simple fallback logic
    let question = "", ans = "", explanation = "";
    
    if (topic === Topic.MULTIPLICATION) {
        question = `כמה זה ${num1} × ${num2}?`;
        ans = (num1 * num2).toString();
        explanation = `כפל הוא חיבור חוזר. ${num1} פעמים ${num2} זה ${ans}.`;
    } else {
        // Default to addition
        question = `כמה זה ${num1} + ${num2}?`;
        ans = (num1 + num2).toString();
        explanation = `אם מחברים ${num1} ועוד ${num2}, מקבלים ${ans}.`;
    }

    // Generate options
    const correct = parseInt(ans);
    // Create unique options
    const optionsSet = new Set<string>();
    optionsSet.add(ans);
    while(optionsSet.size < 4) {
        optionsSet.add((correct + Math.floor(Math.random() * 10) - 5).toString());
    }
    const options = Array.from(optionsSet).sort(() => Math.random() - 0.5);

    return {
        question,
        options,
        correctAnswer: ans,
        explanation,
        topic: topic || Topic.ADDITION,
        difficulty: Difficulty.BEGINNER,
        isChallenge: false
    };
};

export const generateMathProblem = async (topic: Topic, difficulty: Difficulty): Promise<MathProblem | null> => {
  const ai = getAiClient();
  
  if (!ai) {
    // Simulate network delay for realistic feel
    await new Promise(r => setTimeout(r, 500));
    return getFallbackProblem(topic);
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
    if (!text) throw new Error("No response text");
    
    const data = JSON.parse(text);
    return {
      ...data,
      topic,
      difficulty
    };
  } catch (error) {
    console.error("Error generating math problem with AI:", error);
    return getFallbackProblem(topic);
  }
};

export const getTutorResponse = async (message: string, history: {role: string, parts: {text: string}[]}[]): Promise<string> => {
    const ai = getAiClient();
    if (!ai) return "היי! כרגע אין לי חיבור לשרת (חסר מפתח API), אז אני לא יכול לענות. אבל אפשר לשחק במשחקים!";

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

export const generatePersonalizedAnalysis = async (stats: UserStats): Promise<string> => {
    const ai = getAiClient();
    if (!ai) return "לא ניתן לבצע ניתוח חכם ללא חיבור ל-API.";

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

import { GoogleGenAI, Type } from "@google/genai";
import { TableData, TableRequestOptions } from "../types";

const LOCAL_STORAGE_KEY_NAME = 'tablemind_api_key';

// Helper: Get key from storage or env
export const getStoredApiKey = (): string | null => {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem(LOCAL_STORAGE_KEY_NAME);
    if (stored) return stored;
  }
  // Fallback to env if available (dev mode)
  try {
     if (typeof process !== 'undefined' && process.env && process.env.API_KEY) {
       return process.env.API_KEY;
     }
  } catch(e) {}
  return null;
};

// Helper: Validate Key by making a small request
export const validateApiKey = async (key: string): Promise<boolean> => {
  try {
    const tempAi = new GoogleGenAI({ apiKey: key });
    // Minimal request to check validity
    await tempAi.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Test",
    });
    return true;
  } catch (error) {
    console.error("API Key Validation Failed:", error);
    return false;
  }
};

export const saveApiKey = (key: string) => {
  localStorage.setItem(LOCAL_STORAGE_KEY_NAME, key);
};

export const clearApiKey = () => {
  localStorage.removeItem(LOCAL_STORAGE_KEY_NAME);
};


// Lazy initialization of AI client
let aiClient: GoogleGenAI | null = null;
let currentKey: string | null = null;

const getAiClient = () => {
  const key = getStoredApiKey();
  if (!key) {
    console.warn("No API key found.");
    return null;
  }
  
  // Re-init if key changed or first time
  if (!aiClient || currentKey !== key) {
    try {
      aiClient = new GoogleGenAI({ apiKey: key });
      currentKey = key;
    } catch (error) {
      console.error("Failed to initialize GoogleGenAI:", error);
      return null;
    }
  }
  return aiClient;
};

const createFallbackTable = (options: TableRequestOptions): TableData => {
  const columns = Array.from({ length: options.columnCount }, (_, index) => `עמודה ${index + 1}`);
  const rows = Array.from({ length: options.rowCount }, (_, rowIndex) =>
    columns.map((_, colIndex) => `ערך ${rowIndex + 1}.${colIndex + 1}`)
  );

  return {
    title: "טבלת דמו",
    columns,
    rows,
    summary: "דוגמה מהירה שתראה איך הטבלה תיראה עם הנתונים שלך."
  };
};

const normalizeTableData = (data: TableData, options: TableRequestOptions): TableData => {
  const safeColumns = (Array.isArray(data.columns) ? data.columns : []).filter(Boolean);
  const normalizedColumns = Array.from({ length: options.columnCount }, (_, index) => {
    return safeColumns[index] ?? `עמודה ${index + 1}`;
  });

  const safeRows = Array.isArray(data.rows) ? data.rows : [];
  const normalizedRows = Array.from({ length: options.rowCount }, (_, rowIndex) => {
    const row = Array.isArray(safeRows[rowIndex]) ? safeRows[rowIndex] : [];
    return Array.from({ length: options.columnCount }, (_, colIndex) => row[colIndex] ?? "—");
  });

  return {
    title: data.title?.trim() || "טבלה חכמה",
    columns: normalizedColumns,
    rows: normalizedRows,
    summary: data.summary?.trim() || "הטבלה נבנתה אוטומטית לפי ההנחיות שלך."
  };
};

export const generateTableFromPrompt = async (
  prompt: string,
  options: TableRequestOptions
): Promise<TableData> => {
  const ai = getAiClient();

  if (!ai) {
    await new Promise((r) => setTimeout(r, 400));
    return createFallbackTable(options);
  }

  const requestPrompt = `You are an expert data analyst.
Create a structured table in Hebrew based on the user request.
User request: "${prompt}"
Table constraints:
- Columns: ${options.columnCount}
- Rows: ${options.rowCount}
Return JSON with:
- title (short Hebrew title)
- columns (array of column headers)
- rows (array of arrays, each row length equals columns)
- summary (one short Hebrew sentence)
`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: requestPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            columns: { type: Type.ARRAY, items: { type: Type.STRING } },
            rows: { type: Type.ARRAY, items: { type: Type.ARRAY, items: { type: Type.STRING } } },
            summary: { type: Type.STRING }
          },
          required: ["title", "columns", "rows", "summary"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response text");
    }

    const parsed = JSON.parse(text) as TableData;
    return normalizeTableData(parsed, options);
  } catch (error) {
    console.error("AI Error:", error);
    return createFallbackTable(options);
  }
};

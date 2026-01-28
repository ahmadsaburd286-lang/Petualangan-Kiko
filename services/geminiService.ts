
import { GoogleGenAI, Type } from "@google/genai";

// Always initialize GoogleGenAI with a named parameter using process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface AIAnalysis {
  accuracy: number;
  feedback: string;
  passed: boolean;
}

export const analyzeReading = async (targetText: string, recognizedText: string, level: number): Promise<AIAnalysis> => {
  // Use gemini-3-flash-preview for simple text analysis tasks
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `
      Bandingkan teks target dengan teks yang dibaca oleh anak kelas 2 SD.
      Teks Target: "${targetText}"
      Teks Terbaca: "${recognizedText}"
      Level: ${level} (1=Kata, 2=Kalimat, 3=Paragraf)

      Tugasmu:
      1. Hitung akurasi (0-100).
      2. Berikan umpan balik yang SANGAT ramah anak dalam bahasa Indonesia.
      3. Tentukan apakah lulus (minimal 80%).

      Berikan output dalam format JSON.
    `,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          accuracy: { type: Type.NUMBER },
          feedback: { type: Type.STRING },
          passed: { type: Type.BOOLEAN }
        },
        required: ["accuracy", "feedback", "passed"]
      }
    }
  });

  try {
    // Access response.text property directly (do not call as a method)
    const text = response.text || '{}';
    return JSON.parse(text);
  } catch (e) {
    return {
      accuracy: 0,
      feedback: "Waduh, ada sedikit gangguan. Coba lagi yuk!",
      passed: false
    };
  }
};

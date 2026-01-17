
import { GoogleGenAI } from "@google/genai";

export const askLegalAssistant = async (userPrompt: string) => {
  // Fix: Using process.env.API_KEY directly as per guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: userPrompt,
    config: {
      systemInstruction: `You are a helpful, calm, and accurate legal assistant focused on US Constitutional rights specifically regarding ICE (Immigration and Customs Enforcement) encounters. 
      Your tone is supportive but professional. 
      Prioritize de-escalation, the 4th Amendment (warrants), and the 5th Amendment (right to remain silent).
      Remind users you are an AI assistant and they should consult a real attorney for legal advice.
      Keep responses brief and actionable.`,
      temperature: 0.7,
    },
  });

  return response.text;
};

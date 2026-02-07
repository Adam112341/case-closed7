
import { GoogleGenAI, Type } from "@google/genai";
import { Case, Language, Difficulty } from "./types";

/**
 * Logic-focused sketch generator.
 */
export async function generateVisualSketch(prompt: string): Promise<string> {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return "";

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: `A forensic sketch of evidence: ${prompt}. Monochrome, technical style, focus on physical details.` }]
      },
      config: { imageConfig: { aspectRatio: "1:1" } },
    });
    
    const candidate = response.candidates?.[0];
    if (candidate?.content?.parts) {
      for (const part of candidate.content.parts) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    return "";
  } catch (e) {
    return "";
  }
}

/**
 * Logical Deduction Engine.
 * Generates cases where solutions are derived purely from spatial/temporal contradictions.
 */
export async function generateCase(language: Language, difficulty: Difficulty = 'Medium'): Promise<Case> {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API_KEY missing.");

  const ai = new GoogleGenAI({ apiKey });
  
  const systemInstruction = `
    You are a Pure Logic Mystery Engine. 
    GENERATE: A case file where the player MUST use deduction to find the culprit.
    
    RULES:
    1. ZERO narrative, storytelling, or flavor text. No "detective" or "mystery" tropes.
    2. THE LOGIC: Exactly one suspect's alibi is mathematically impossible based on one specific piece of evidence.
    3. THE DATA: Provide precise timestamps (e.g., 10:15 PM) and locations.
    4. Provide localized strings for 'en', 'fr', and 'ar'.
    5. Suspects: 's1', 's2', 's3'.
    6. [RECONSTRUCT] tag in evidence description for visualization.
    
    SCHEMA: Return JSON matching the Case interface.
  `;

  const localizedStringSchema = {
    type: Type.OBJECT,
    properties: {
      en: { type: Type.STRING },
      fr: { type: Type.STRING },
      ar: { type: Type.STRING },
    },
    required: ['en', 'fr', 'ar']
  };

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      title: localizedStringSchema,
      description: localizedStringSchema,
      type: localizedStringSchema,
      difficulty: { type: Type.STRING },
      suspects: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            name: localizedStringSchema,
            description: localizedStringSchema,
            alibi: localizedStringSchema,
            motive: localizedStringSchema,
          },
          required: ['id', 'name', 'description', 'alibi', 'motive']
        }
      },
      evidence: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: localizedStringSchema,
            description: localizedStringSchema,
            type: { type: Type.STRING },
          },
          required: ['id', 'title', 'description', 'type']
        }
      },
      statements: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            witnessName: localizedStringSchema,
            text: localizedStringSchema,
          },
          required: ['id', 'witnessName', 'text']
        }
      },
      solution: {
        type: Type.OBJECT,
        properties: {
          perpetratorIds: { type: Type.ARRAY, items: { type: Type.STRING } },
          explanation: localizedStringSchema,
        },
        required: ['perpetratorIds', 'explanation']
      }
    },
    required: ['title', 'description', 'type', 'difficulty', 'suspects', 'evidence', 'statements', 'solution']
  };

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [{ text: `Generate a logic-based case dossier. Difficulty: ${difficulty}. Include temporal contradictions.` }]
    },
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema
    }
  });

  if (!response.text) throw new Error("Empty AI response.");
  const caseData = JSON.parse(response.text.trim());
  
  await Promise.all(caseData.evidence.map(async (item: any) => {
    if (item.description.en.includes('[RECONSTRUCT]')) {
      const prompt = item.description.en.replace('[RECONSTRUCT]', '').trim();
      item.imageUrl = await generateVisualSketch(prompt);
      const clean = (s: string) => s.replace('[RECONSTRUCT]', '').trim();
      item.description.en = clean(item.description.en);
      item.description.fr = clean(item.description.fr);
      item.description.ar = clean(item.description.ar);
    }
  }));

  return { ...caseData, id: `case-${Date.now()}` };
}

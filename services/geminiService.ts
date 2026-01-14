
import { GoogleGenAI, Type } from "@google/genai";
import { CaseDetails, CaseOutcome, EvidenceItem, Character } from '../types';

let genAI: GoogleGenAI | null = null;

export const initGemini = (apiKey: string) => {
  genAI = new GoogleGenAI({ apiKey });
};

const getAI = () => {
  if (!genAI) throw new Error("AI not initialized");
  return genAI;
};

export const generateCaseContent = async (caseTitle: string, caseDesc: string): Promise<CaseDetails> => {
  const ai = getAI();
  
  const prompt = `
    Create a detailed scenario for a Supreme Court of India game.
    Case Title: ${caseTitle}
    Context: ${caseDesc}
    
    You need to generate:
    1. A dramatic summary of the case facts.
    2. A Petitioner character (Name, Role, Argument).
    3. A Respondent character (Name, Role, Argument).
    4. Two Witness characters with short testimonies.
    5. Four pieces of evidence (Document, Digital, or Testimony).
    6. The core Constitutional Legal Question.

    Tone: Serious, Legal, Dramatic. Indian context (names, places, laws like Article 21, 19, etc.).
    Crucial: Assign each character a 'portraitId' (1-1000) and a 'mood' (e.g., AGGRESSIVE, CALM, DISTRESSED, STERN).
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          summary: { type: Type.STRING },
          petitioner: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              role: { type: Type.STRING },
              dialogue: { type: Type.STRING },
              portraitId: { type: Type.INTEGER },
              mood: { type: Type.STRING }
            },
            required: ["name", "role", "dialogue", "portraitId", "mood"]
          },
          respondent: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              role: { type: Type.STRING },
              dialogue: { type: Type.STRING },
              portraitId: { type: Type.INTEGER },
              mood: { type: Type.STRING }
            },
            required: ["name", "role", "dialogue", "portraitId", "mood"]
          },
          witnesses: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                role: { type: Type.STRING },
                dialogue: { type: Type.STRING },
                portraitId: { type: Type.INTEGER },
                mood: { type: Type.STRING }
              },
              required: ["name", "role", "dialogue", "portraitId", "mood"]
            }
          },
          evidence: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                name: { type: Type.STRING },
                description: { type: Type.STRING },
                type: { type: Type.STRING, enum: ['DOCUMENT', 'DIGITAL', 'TESTIMONY', 'VIDEO'] },
                icon: { type: Type.STRING }
              },
              required: ["name", "description", "type"]
            }
          },
          legalQuestion: { type: Type.STRING }
        },
        required: ["title", "summary", "petitioner", "respondent", "witnesses", "evidence", "legalQuestion"]
      }
    }
  });

  const text = response.text;
  if (text) {
    try {
      return JSON.parse(text) as CaseDetails;
    } catch (e) {
      console.error("JSON Parse Error:", e, text);
      throw new Error("Invalid response format from AI");
    }
  }
  throw new Error("Failed to generate case details");
};

export const generateCaseOutcome = async (
  caseTitle: string, 
  decision: string, 
  philosophy: string
): Promise<CaseOutcome> => {
  const ai = getAI();

  const prompt = `
    The player (Supreme Court Justice) has made a decision on the case: ${caseTitle}.
    Decision: ${decision}
    Philosophy: ${philosophy}

    Generate the aftermath:
    1. A Newspaper Headline.
    2. A short news article snippet (approx 50 words).
    3. Numerical changes to game stats (Public Opinion, Democracy Index, State Pressure, Media Narrative).
    
    Stats Range: -15 to +15.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          headline: { type: Type.STRING },
          article: { type: Type.STRING },
          statChanges: {
            type: Type.OBJECT,
            properties: {
              publicOpinion: { type: Type.INTEGER },
              democracyIndex: { type: Type.INTEGER },
              statePressure: { type: Type.INTEGER },
              mediaNarrative: { type: Type.INTEGER }
            },
            required: ["publicOpinion", "democracyIndex", "statePressure", "mediaNarrative"]
          }
        },
        required: ["headline", "article", "statChanges"]
      }
    }
  });

  const text = response.text;
  if (text) {
    return JSON.parse(text) as CaseOutcome;
  }
  throw new Error("Failed to generate outcome");
};

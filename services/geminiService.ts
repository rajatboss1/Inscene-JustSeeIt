
import { GoogleGenAI } from "@google/genai";
import { SYSTEM_PROMPT_TEMPLATE } from "../constants.ts";
import { CharacterType, Episode, Message } from "../types.ts";

export class GeminiService {
  private ai: GoogleGenAI | null = null;
  private model = 'gemini-3-flash-preview';

  constructor() {
    this.init();
  }

  private init() {
    // Attempt to retrieve the API key from potential process.env locations safely
    const apiKey = (window as any).process?.env?.API_KEY || (typeof process !== 'undefined' ? process.env?.API_KEY : '');
    
    if (apiKey) {
      this.ai = new GoogleGenAI({ apiKey });
    } else {
      console.warn("Gemini API Key is missing. Ensure the API_KEY environment variable is set in Vercel.");
    }
  }

  async getResponse(
    episode: Episode,
    userCharacter: CharacterType,
    aiCharacter: CharacterType,
    chatHistory: Message[]
  ): Promise<string> {
    // Re-attempt init in case the key becomes available via late binding
    if (!this.ai) {
      this.init();
    }

    if (!this.ai) {
      return "Network mein thoda issue hai... (Make sure to add your API_KEY to Vercel environment variables)";
    }

    const systemInstruction = SYSTEM_PROMPT_TEMPLATE
      .replace('{userCharacter}', userCharacter)
      .replace('{aiCharacter}', aiCharacter)
      .replace('{episodeNumber}', episode.id.toString())
      .replace('{episodeTitle}', episode.title)
      .replace('{episodeContext}', episode.context);

    // Format history for the model
    const contents = chatHistory.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model' as const,
      parts: [{ text: msg.text }]
    }));

    try {
      const response = await this.ai.models.generateContent({
        model: this.model,
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.9,
          topP: 0.95,
        },
      });

      return response.text?.trim() || "Kuch samajh nahi aaya... phir se bolo?";
    } catch (error) {
      console.error("Gemini API Error:", error);
      return "Arre yaar, dimag kaam nahi kar raha mera abhi. Connection check karo?";
    }
  }
}

export const geminiService = new GeminiService();

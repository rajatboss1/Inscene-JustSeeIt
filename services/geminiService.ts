
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { SYSTEM_PROMPT_TEMPLATE } from "../constants";
import { CharacterType, Episode, Message } from "../types";

export class GeminiService {
  private ai: GoogleGenAI;
  private model = 'gemini-3-flash-preview';

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async getResponse(
    episode: Episode,
    userCharacter: CharacterType,
    aiCharacter: CharacterType,
    chatHistory: Message[]
  ): Promise<string> {
    const systemInstruction = SYSTEM_PROMPT_TEMPLATE
      .replace('{userCharacter}', userCharacter)
      .replace('{aiCharacter}', aiCharacter)
      .replace('{episodeNumber}', episode.id.toString())
      .replace('{episodeTitle}', episode.title)
      .replace('{episodeContext}', episode.context);

    // Filter out timestamps and format for Gemini
    const contents = chatHistory.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    }));

    try {
      const response = await this.ai.models.generateContent({
        model: this.model,
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.85,
          topP: 0.95,
        },
      });

      return response.text?.trim() || "Hmm...";
    } catch (error) {
      console.error("Gemini API Error:", error);
      return "Network thoda slow hai lagta hai... connection check kar lo?";
    }
  }
}

export const geminiService = new GeminiService();

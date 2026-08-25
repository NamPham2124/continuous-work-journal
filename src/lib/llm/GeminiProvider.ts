import { LLMProvider, LLMGenerateOptions } from "./LLMProvider";

export class GeminiProvider implements LLMProvider {
  id = "gemini";
  name = "Google Gemini";
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model: string = "gemini-1.5-flash") {
    this.apiKey = apiKey;
    this.model = model;
  }

  async generateResponse(options: LLMGenerateOptions): Promise<string> {
    if (!this.apiKey) {
      throw new Error("Gemini API key is not configured. Please set it in Settings.");
    }

    const contents: any[] = [];

    // Combine system prompt and structured context
    let systemInstructionText = options.systemPrompt || "You are an expert AI technical assistant and pair-programmer for a personal work journal.";
    if (options.context) {
      systemInstructionText += `\n\n--- CONTINUOUS WORK CONTEXT ---\n${options.context}\n-------------------------------`;
    }

    for (const msg of options.messages) {
      contents.push({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }],
      });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemInstructionText }],
          },
          contents,
          generationConfig: {
            temperature: options.temperature ?? 0.4,
            maxOutputTokens: options.maxTokens ?? 2048,
          },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Gemini API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    const candidate = data.candidates?.[0];
    if (!candidate || !candidate.content?.parts?.[0]?.text) {
      throw new Error("No response returned from Gemini.");
    }

    return candidate.content.parts[0].text;
  }
}

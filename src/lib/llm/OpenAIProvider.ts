import { LLMProvider, LLMGenerateOptions } from "./LLMProvider";

export class OpenAIProvider implements LLMProvider {
  id = "openai";
  name = "OpenAI GPT-4o";
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model: string = "gpt-4o-mini") {
    this.apiKey = apiKey;
    this.model = model;
  }

  async generateResponse(options: LLMGenerateOptions): Promise<string> {
    if (!this.apiKey) {
      throw new Error("OpenAI API key is not configured. Please set it in Settings.");
    }

    const messages: any[] = [];

    let systemText = options.systemPrompt || "You are an expert AI technical assistant and pair-programmer for a personal work journal.";
    if (options.context) {
      systemText += `\n\n--- CONTINUOUS WORK CONTEXT ---\n${options.context}\n-------------------------------`;
    }

    messages.push({ role: "system", content: systemText });

    for (const msg of options.messages) {
      messages.push({
        role: msg.role,
        content: msg.content,
      });
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages,
        temperature: options.temperature ?? 0.4,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenAI API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || "No response returned from OpenAI.";
  }
}

import { LLMProvider, LLMGenerateOptions } from "./LLMProvider";

export class ClaudeProvider implements LLMProvider {
  id = "anthropic";
  name = "Anthropic Claude";
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model: string = "claude-3-5-sonnet-20241022") {
    this.apiKey = apiKey;
    this.model = model;
  }

  async generateResponse(options: LLMGenerateOptions): Promise<string> {
    if (!this.apiKey) {
      throw new Error("Anthropic API key is not configured. Please set it in Settings.");
    }

    let systemText = options.systemPrompt || "You are an expert AI technical assistant for a personal work journal.";
    if (options.context) {
      systemText += `\n\n--- CONTINUOUS WORK CONTEXT ---\n${options.context}\n-------------------------------`;
    }

    const messages = options.messages.map((m) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: m.content,
    }));

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": this.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: this.model,
        max_tokens: options.maxTokens ?? 2048,
        system: systemText,
        messages,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Anthropic API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    return data.content?.[0]?.text || "No response returned from Claude.";
  }
}

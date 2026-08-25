import { LLMProvider, LLMGenerateOptions } from "./LLMProvider";

export class OllamaProvider implements LLMProvider {
  id = "ollama";
  name = "Ollama (Local LLM)";
  private baseUrl: string;
  private model: string;

  constructor(baseUrl: string = "http://localhost:11434", model: string = "llama3:latest") {
    this.baseUrl = baseUrl.replace(/\/$/, "");
    this.model = model;
  }

  async generateResponse(options: LLMGenerateOptions): Promise<string> {
    let systemText = options.systemPrompt || "You are an expert AI technical assistant for a personal work journal.";
    if (options.context) {
      systemText += `\n\n--- CONTINUOUS WORK CONTEXT ---\n${options.context}\n-------------------------------`;
    }

    const messages = [
      { role: "system", content: systemText },
      ...options.messages.map((m) => ({ role: m.role, content: m.content })),
    ];

    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: this.model,
        messages,
        stream: false,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Ollama error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    return data.message?.content || "No response returned from Ollama.";
  }
}

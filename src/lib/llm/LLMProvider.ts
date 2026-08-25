export interface LLMMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface LLMGenerateOptions {
  systemPrompt?: string;
  context?: string;
  messages: LLMMessage[];
  temperature?: number;
  maxTokens?: number;
}

export interface LLMProvider {
  id: string;
  name: string;
  generateResponse(options: LLMGenerateOptions): Promise<string>;
}

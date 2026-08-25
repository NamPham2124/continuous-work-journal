import prisma from "@/lib/prisma";
import { LLMProvider } from "./LLMProvider";
import { GeminiProvider } from "./GeminiProvider";
import { OpenAIProvider } from "./OpenAIProvider";
import { ClaudeProvider } from "./ClaudeProvider";
import { OllamaProvider } from "./OllamaProvider";
import { BuiltinProvider } from "./BuiltinProvider";

export class LLMFactory {
  static async getProvider(): Promise<LLMProvider> {
    try {
      const settings = await prisma.appSetting.findMany();
      const settingsMap: Record<string, string> = {};
      settings.forEach((s) => {
        settingsMap[s.key] = s.value;
      });

      const providerType =
        settingsMap["ai_provider"] || process.env.DEFAULT_AI_PROVIDER || "builtin";

      const geminiKey = settingsMap["gemini_api_key"] || process.env.GEMINI_API_KEY || "";
      const openaiKey = settingsMap["openai_api_key"] || process.env.OPENAI_API_KEY || "";
      const claudeKey = settingsMap["claude_api_key"] || process.env.ANTHROPIC_API_KEY || "";
      const ollamaUrl = settingsMap["ollama_url"] || process.env.OLLAMA_BASE_URL || "http://localhost:11434";
      const ollamaModel = settingsMap["ollama_model"] || "llama3:latest";
      const geminiModel = settingsMap["gemini_model"] || "gemini-1.5-flash";
      const openaiModel = settingsMap["openai_model"] || "gpt-4o-mini";

      if (providerType === "gemini" && geminiKey) {
        return new GeminiProvider(geminiKey, geminiModel);
      }
      if (providerType === "openai" && openaiKey) {
        return new OpenAIProvider(openaiKey, openaiModel);
      }
      if (providerType === "anthropic" && claudeKey) {
        return new ClaudeProvider(claudeKey);
      }
      if (providerType === "ollama") {
        return new OllamaProvider(ollamaUrl, ollamaModel);
      }

      // Default fallback
      if (geminiKey) return new GeminiProvider(geminiKey, geminiModel);
      if (openaiKey) return new OpenAIProvider(openaiKey, openaiModel);

      return new BuiltinProvider();
    } catch {
      return new BuiltinProvider();
    }
  }
}

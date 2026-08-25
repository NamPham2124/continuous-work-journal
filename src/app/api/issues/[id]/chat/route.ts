import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { AIContextBuilder } from "@/services/AIContextBuilder";
import { LLMFactory } from "@/lib/llm/LLMFactory";
import { LLMMessage } from "@/lib/llm/LLMProvider";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const thread = await prisma.chatThread.findUnique({
      where: { issueId: params.id },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!thread) {
      // Auto create thread if missing
      const newThread = await prisma.chatThread.create({
        data: { issueId: params.id },
        include: { messages: true },
      });
      return NextResponse.json({ success: true, data: newThread.messages });
    }

    return NextResponse.json({ success: true, data: thread.messages });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const userMessageContent = body.content?.trim();

    if (!userMessageContent) {
      return NextResponse.json({ success: false, error: "Message content cannot be empty" }, { status: 400 });
    }

    // 1. Ensure chat thread exists
    let thread = await prisma.chatThread.findUnique({
      where: { issueId: params.id },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });

    if (!thread) {
      thread = await prisma.chatThread.create({
        data: { issueId: params.id },
        include: { messages: true },
      });
    }

    // 2. Save user message
    const userMsg = await prisma.chatMessage.create({
      data: {
        threadId: thread.id,
        role: "user",
        content: userMessageContent,
      },
    });

    // 3. Build focused, high-signal context using AIContextBuilder
    const { contextText } = await AIContextBuilder.buildContextForIssue(params.id);

    // 4. Construct messages payload
    const recentMessages = await prisma.chatMessage.findMany({
      where: { threadId: thread.id },
      orderBy: { createdAt: "asc" },
      take: 12,
    });

    const llmMessages: LLMMessage[] = recentMessages.map((m) => ({
      role: m.role as "user" | "assistant" | "system",
      content: m.content,
    }));

    // 5. Get active LLM provider and generate response
    const provider = await LLMFactory.getProvider();
    const aiResponseText = await provider.generateResponse({
      systemPrompt: `You are an expert AI technical assistant and pair-programmer in a Personal Continuous Work Journal.
Your goal is to help the user solve technical issues, understand concepts, and make progress across their working sessions.
Be concise, clear, direct, and structured. Use Markdown with code snippets and math LaTeX formulas where appropriate.
Explain step-by-step and provide actionable code or suggestions.`,
      context: contextText,
      messages: llmMessages,
    });

    // 6. Save AI message
    const assistantMsg = await prisma.chatMessage.create({
      data: {
        threadId: thread.id,
        role: "assistant",
        content: aiResponseText,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        userMessage: userMsg,
        assistantMessage: assistantMsg,
        provider: provider.name,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

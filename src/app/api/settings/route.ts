import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = await prisma.appSetting.findMany();
    const map: Record<string, string> = {
      ai_provider: "builtin",
      gemini_model: "gemini-1.5-flash",
      openai_model: "gpt-4o-mini",
      ollama_url: "http://localhost:11434",
      ollama_model: "llama3:latest",
    };

    settings.forEach((s) => {
      // Mask API keys for safety in GET
      if (s.key.includes("api_key") && s.value) {
        map[s.key] = s.value.substring(0, 4) + "..." + s.value.substring(s.value.length - 4);
      } else {
        map[s.key] = s.value;
      }
    });

    return NextResponse.json({ success: true, data: map });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    for (const [key, val] of Object.entries(body)) {
      if (typeof val === "string") {
        await prisma.appSetting.upsert({
          where: { key },
          update: { value: val },
          create: { key, value: val },
        });
      }
    }

    return NextResponse.json({ success: true, message: "Settings saved successfully" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

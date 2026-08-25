import { NextRequest, NextResponse } from "next/server";
import { SessionService } from "@/services/SessionService";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await SessionService.getSessionWithChain(params.id);
    if (!session) {
      return NextResponse.json({ success: false, error: "Session not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: session });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const { tasks, ...sessionData } = body;

    const updated = await SessionService.updateSession(params.id, sessionData);

    // If tasks array is sent for sync
    if (Array.isArray(tasks)) {
      // update or create tasks
      for (const t of tasks) {
        if (t.id && !t.id.startsWith("temp-")) {
          await prisma.taskItem.update({
            where: { id: t.id },
            data: { title: t.title, completed: t.completed },
          });
        } else if (t.title) {
          await prisma.taskItem.create({
            data: {
              sessionId: params.id,
              title: t.title,
              completed: t.completed || false,
            },
          });
        }
      }
    }

    const fullSession = await SessionService.getSessionWithChain(params.id);
    return NextResponse.json({ success: true, data: fullSession });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await SessionService.deleteSession(params.id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

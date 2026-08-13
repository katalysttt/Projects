import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { runOverdueFollowUps } from "@/lib/workflow-engine";

// Scheduled entry point for "smart follow-ups" (deck: automated overdue-task
// nudges). Configure a scheduler (Vercel Cron, GitHub Actions, cron-job.org)
// to hit this route periodically with header `Authorization: Bearer <CRON_SECRET>`.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "CRON_SECRET is not configured." }, { status: 500 });
  }
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const workspaces = await prisma.workspace.findMany({
    where: { workflows: { some: { status: "ACTIVE" } } },
    select: { id: true },
  });

  const summary = [];
  for (const workspace of workspaces) {
    const results = await runOverdueFollowUps(workspace.id);
    summary.push({ workspaceId: workspace.id, results });
  }

  return NextResponse.json({ workspacesProcessed: workspaces.length, summary });
}

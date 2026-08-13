import { NextResponse } from "next/server";
import { requireWorkspaceForCurrentUser } from "@/lib/workspace";
import { prisma } from "@/lib/prisma";
import { generateWorkflow } from "@/lib/ai/workflowBuilder";
import type { Prisma } from "@prisma/client";

export async function POST(req: Request) {
  let workspace;
  try {
    ({ workspace } = await requireWorkspaceForCurrentUser());
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const userPrompt = typeof body?.prompt === "string" ? body.prompt : undefined;

  const [integrations, tasks] = await Promise.all([
    prisma.integration.findMany({ where: { workspaceId: workspace.id }, select: { provider: true } }),
    prisma.task.findMany({
      where: { workspaceId: workspace.id },
      take: 30,
      orderBy: { updatedAt: "desc" },
      select: { title: true, status: true, assignee: true, dueAt: true, provider: true },
    }),
  ]);

  try {
    const definition = await generateWorkflow({
      workspaceName: workspace.name,
      connectedProviders: integrations.map((i) => i.provider),
      taskSample: tasks.map((t) => ({
        title: t.title,
        status: t.status,
        assignee: t.assignee,
        dueAt: t.dueAt ? t.dueAt.toISOString() : null,
        provider: t.provider,
      })),
      userPrompt,
    });

    const workflow = await prisma.workflow.create({
      data: {
        workspaceId: workspace.id,
        name: definition.name,
        description: definition.description,
        definition: definition as unknown as Prisma.InputJsonValue,
        generatedByAi: true,
        status: "DRAFT",
      },
    });

    return NextResponse.json({ workflow });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Workflow generation failed." },
      { status: 500 }
    );
  }
}

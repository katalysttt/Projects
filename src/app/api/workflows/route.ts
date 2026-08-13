import { NextResponse } from "next/server";
import { z } from "zod";
import { requireWorkspaceForCurrentUser } from "@/lib/workspace";
import { prisma } from "@/lib/prisma";
import { workflowDefinitionSchema } from "@/lib/ai/workflowBuilder";
import type { Prisma } from "@prisma/client";

export async function GET() {
  try {
    const { workspace } = await requireWorkspaceForCurrentUser();
    const workflows = await prisma.workflow.findMany({
      where: { workspaceId: workspace.id },
      orderBy: { createdAt: "desc" },
      include: { runs: { orderBy: { ranAt: "desc" }, take: 3 } },
    });
    return NextResponse.json({ workflows });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

const createSchema = z.object({
  definition: workflowDefinitionSchema,
});

export async function POST(req: Request) {
  let workspace;
  try {
    ({ workspace } = await requireWorkspaceForCurrentUser());
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }

  const { definition } = parsed.data;
  const workflow = await prisma.workflow.create({
    data: {
      workspaceId: workspace.id,
      name: definition.name,
      description: definition.description,
      definition: definition as unknown as Prisma.InputJsonValue,
      generatedByAi: false,
      status: "DRAFT",
    },
  });

  return NextResponse.json({ workflow });
}

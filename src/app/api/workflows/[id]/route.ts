import { NextResponse } from "next/server";
import { z } from "zod";
import { requireWorkspaceForCurrentUser } from "@/lib/workspace";
import { prisma } from "@/lib/prisma";

const updateSchema = z.object({
  status: z.enum(["DRAFT", "ACTIVE", "PAUSED"]),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  let workspace;
  try {
    ({ workspace } = await requireWorkspaceForCurrentUser());
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }

  const result = await prisma.workflow.updateMany({
    where: { id, workspaceId: workspace.id },
    data: { status: parsed.data.status },
  });
  if (result.count === 0) {
    return NextResponse.json({ error: "Workflow not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  let workspace;
  try {
    ({ workspace } = await requireWorkspaceForCurrentUser());
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  await prisma.workflow.deleteMany({ where: { id, workspaceId: workspace.id } });
  return NextResponse.json({ ok: true });
}

import { NextResponse } from "next/server";
import { requireWorkspaceForCurrentUser } from "@/lib/workspace";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const { workspace } = await requireWorkspaceForCurrentUser();
    const integrations = await prisma.integration.findMany({
      where: { workspaceId: workspace.id },
      select: { id: true, provider: true, externalId: true, externalMeta: true, createdAt: true },
    });
    return NextResponse.json({ integrations });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

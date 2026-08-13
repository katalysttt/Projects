import { NextResponse } from "next/server";
import { requireWorkspaceForCurrentUser } from "@/lib/workspace";
import { prisma } from "@/lib/prisma";
import { IntegrationProvider } from "@prisma/client";

function parseProvider(value: string): IntegrationProvider | null {
  const upper = value.toUpperCase();
  return upper in IntegrationProvider ? (upper as IntegrationProvider) : null;
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ provider: string }> }) {
  try {
    const { workspace } = await requireWorkspaceForCurrentUser();
    const { provider: providerParam } = await params;
    const provider = parseProvider(providerParam);
    if (!provider) {
      return NextResponse.json({ error: "Unknown provider" }, { status: 400 });
    }

    await prisma.integration.deleteMany({ where: { workspaceId: workspace.id, provider } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

// Alliance keeps the MVP simple: every user has exactly one workspace,
// created automatically at signup. Multi-workspace support is future work.
export async function requireWorkspaceForCurrentUser() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("UNAUTHENTICATED");
  }

  const membership = await prisma.workspaceMember.findFirst({
    where: { userId: session.user.id },
    include: { workspace: true },
    orderBy: { createdAt: "asc" },
  });

  if (!membership) {
    throw new Error("NO_WORKSPACE");
  }

  return { session, workspace: membership.workspace };
}

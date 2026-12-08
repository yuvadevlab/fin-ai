import { PrismaClient, WorkspaceType } from "@fin-ai/database";

/**
 * Resolves all member user IDs for a given workspace.
 * If workspace is SHARED, returns [ownerId, ...memberUserIds].
 * If PERSONAL or missing, returns [fallbackUserId].
 */
export async function resolveWorkspaceMemberIds(
  prisma: { workspace: PrismaClient["workspace"] },
  workspaceId?: string,
  fallbackUserId?: string,
): Promise<string[]> {
  const fallback = fallbackUserId ? [fallbackUserId] : [];
  if (!workspaceId) return fallback;

  try {
    const ws = await prisma.workspace.findUnique({
      where: { id: workspaceId },
      include: { members: { select: { userId: true } } },
    });

    if (!ws) return fallback;
    if (ws.type !== WorkspaceType.SHARED) {
      return [ws.ownerId || fallbackUserId].filter(Boolean) as string[];
    }

    const ids = new Set<string>();
    if (ws.ownerId) ids.add(ws.ownerId);
    ws.members.forEach((m) => {
      if (m.userId) ids.add(m.userId);
    });
    if (fallbackUserId) ids.add(fallbackUserId);

    return Array.from(ids);
  } catch {
    return fallback;
  }
}

/**
 * Returns a Prisma-compatible user filter.
 * When multiple member IDs exist, returns `{ in: memberUserIds }`.
 * Otherwise returns the single `userId`.
 */
export function resolveUserScope(userId: string, memberUserIds?: string[]) {
  return memberUserIds && memberUserIds.length > 0 ? { in: memberUserIds } : userId;
}

/**
 * Builds a strict Prisma scope filter for workspace-owned entities.
 *
 * - Shared workspaces (`memberUserIds.length > 1`): strictly `{ workspaceId }`
 *   so members' private/personal-workspace records are never leaked.
 * - Personal workspace (`workspaceId` set, single member): `{ OR: [{ workspaceId }, { userId }] }`
 *   to include legacy rows created before `workspaceId` was required.
 * - No workspace context: `{ userId }`.
 */
export function buildWorkspaceScope(
  userId: string,
  workspaceId?: string,
  memberUserIds?: string[],
):
  | { workspaceId: string }
  | { OR: [{ workspaceId: string }, { userId: string }] }
  | { userId: string } {
  if (!workspaceId) {
    return { userId };
  }
  if (memberUserIds && memberUserIds.length > 1) {
    return { workspaceId };
  }
  return { OR: [{ workspaceId }, { userId }] };
}

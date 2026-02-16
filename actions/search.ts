"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function search(query: string) {
  const session = await auth();
  if (!session?.user?.id) return { projects: [], tasks: [] };

  const userId = session.user.id;

  if (!query || query.length < 2) return { projects: [], tasks: [] };

  const [projects, tasks] = await Promise.all([
    prisma.project.findMany({
      where: {
        OR: [
          // User is member or owner?
          { members: { some: { userId } } },
          { createdById: userId },
        ],
        name: { contains: query, mode: "insensitive" },
      },
      select: { id: true, name: true },
      take: 5,
    }),
    prisma.task.findMany({
      where: {
        assignedToId: userId,
        title: { contains: query, mode: "insensitive" },
      },
      select: {
        id: true,
        title: true,
        status: true,
        list: { select: { project: { select: { id: true, name: true } } } },
      },
      take: 5,
    }),
  ]);

  return { projects, tasks };
}

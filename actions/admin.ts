"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { hashSync } from "bcryptjs";

export async function getUsers(page = 1, limit = 10) {
  const session = await auth();
  if (!session?.user?.roles?.includes("ADMIN")) return null;

  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      skip,
      take: limit,
      include: {
        userRoles: {
          include: { role: true },
        },
        _count: {
          select: {
            createdProjects: true,
            assignedTasks: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.count(),
  ]);

  return {
    users,
    total,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
  };
}

export async function updateUserRole(
  userId: string,
  action: "promote" | "demote",
) {
  const session = await auth();
  if (!session?.user?.roles?.includes("ADMIN"))
    return { error: "Unauthorized" };

  if (userId === session.user.id) return { error: "Cannot change own role" }; // Prevent locking self out

  const adminRole = await prisma.role.findUnique({ where: { name: "ADMIN" } });
  if (!adminRole) return { error: "Admin role not found" };

  try {
    if (action === "promote") {
      // Check if already admin
      const existing = await prisma.userRole.findUnique({
        where: {
          userId_roleId: {
            userId,
            roleId: adminRole.id,
          },
        },
      });
      if (existing) return { success: true };

      await prisma.userRole.create({
        data: { userId, roleId: adminRole.id },
      });
    } else {
      // Demote
      await prisma.userRole.deleteMany({
        where: {
          userId,
          roleId: adminRole.id,
        },
      });
    }
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    return { error: "Failed to update role" };
  }
}

export async function deleteUser(userId: string) {
  const session = await auth();
  if (!session?.user?.roles?.includes("ADMIN"))
    return { error: "Unauthorized" };

  if (userId === session.user.id) return { error: "Cannot delete self" };

  try {
    await prisma.user.delete({ where: { id: userId } });
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    return { error: "Failed to delete user" };
  }
}

"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export async function getDashboardStats() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const userId = session.user.id;

  const [
    totalProjects,
    totalTasks,
    completedTasks,
    overdueTasks,
    taskStatusDistribution,
    projectsWithLists,
    recentActivity,
  ] = await Promise.all([
    // 1. Total Projects
    prisma.project.count({
      where: { createdById: userId },
    }),

    // 2. Total Tasks
    prisma.task.count({
      where: { assignedToId: userId },
    }),

    // 3. Completed Tasks
    prisma.task.count({
      where: {
        assignedToId: userId,
        status: "COMPLETED",
      },
    }),

    // 4. Overdue Tasks
    prisma.task.count({
      where: {
        assignedToId: userId,
        status: { not: "COMPLETED" },
        dueDate: { lt: new Date() },
      },
    }),

    // 5. Task Status Distribution
    prisma.task.groupBy({
      by: ["status"],
      where: { assignedToId: userId },
      _count: { status: true },
    }),

    // 6. Projects with lists (to calculate velocity in JS)
    prisma.project.findMany({
      where: { createdById: userId },
      include: {
        taskLists: {
          include: {
            _count: {
              select: { tasks: true },
            },
          },
        },
      },
      take: 10, // Limit to 10 for performance
      orderBy: { updatedAt: "desc" }, // Most recent active projects
    }),

    // 7. Recent Activity
    prisma.taskHistory.findMany({
      where: {
        task: {
          assignedToId: userId,
        },
      },
      take: 10,
      orderBy: { changedAt: "desc" },
      include: {
        task: {
          select: { title: true },
        },
        changedBy: {
          select: { name: true, email: true },
        },
      },
    }),
  ]);

  // Process project data for chart
  const projectTaskCounts = projectsWithLists
    .map((project) => ({
      name: project.name,
      tasks: project.taskLists.reduce(
        (acc, list) => acc + list._count.tasks,
        0,
      ),
    }))
    .sort((a, b) => b.tasks - a.tasks)
    .slice(0, 5);

  return {
    totalProjects,
    totalTasks,
    completedTasks,
    overdueTasks,
    taskStatusDistribution: taskStatusDistribution.map((item) => ({
      name: item.status,
      value: item._count.status,
    })),
    projectTaskCounts,
    recentActivity,
  };
}

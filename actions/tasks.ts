"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Prisma } from "@/lib/generated/prisma/client";

const createTaskSchema = z.object({
  listId: z.string().min(1),
  projectId: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]),
  dueDate: z.string().optional(),
  assignedToId: z.string().optional(),
});

export async function createTask(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const raw = {
    listId: formData.get("listId") as string,
    projectId: formData.get("projectId") as string,
    title: formData.get("title") as string,
    description: formData.get("description") as string,
    priority: formData.get("priority") as "LOW" | "MEDIUM" | "HIGH",
    dueDate: formData.get("dueDate") as string,
    assignedToId: formData.get("assignedToId") as string,
  };

  const parsed = createTaskSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  try {
    const list = await prisma.taskList.findUnique({
      where: { id: parsed.data.listId },
      select: { name: true },
    });

    let status: "PENDING" | "IN_PROGRESS" | "COMPLETED" = "PENDING";
    if (list) {
      const name = list.name.toLowerCase();
      if (name.includes("done") || name.includes("complete"))
        status = "COMPLETED";
      else if (name.includes("progress")) status = "IN_PROGRESS";
    }

    const task = await prisma.task.create({
      data: {
        listId: parsed.data.listId,
        title: parsed.data.title,
        description: parsed.data.description,
        priority: parsed.data.priority,
        status,
        dueDate: parsed.data.dueDate
          ? new Date(parsed.data.dueDate)
          : undefined,
        assignedToId: parsed.data.assignedToId || undefined,
      },
    });

    await prisma.taskHistory.create({
      data: {
        taskId: task.id,
        changedById: session.user.id,
        changeType: "CREATED",
        newValue: "Task created",
      },
    });

    revalidatePath(`/projects/${parsed.data.projectId}`);
    return { success: true };
  } catch {
    return { error: "Failed to create task" };
  }
}

export async function updateTask(id: string, projectId: string, data: any) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  try {
    await prisma.task.update({
      where: { id },
      data: {
        ...data,
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      },
    });

    revalidatePath(`/projects/${projectId}`);
    return { success: true };
  } catch {
    return { error: "Failed to update task" };
  }
}

export async function moveTask(
  taskId: string,
  newListId: string,
  projectId: string,
) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  try {
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      select: { listId: true },
    });

    if (task?.listId === newListId) return { success: true };

    const newList = await prisma.taskList.findUnique({
      where: { id: newListId },
      select: { name: true },
    });

    let statusUpdate = {};
    if (newList) {
      const name = newList.name.toLowerCase();
      if (name.includes("done") || name.includes("complete")) {
        statusUpdate = { status: "COMPLETED" };
      } else if (name.includes("progress")) {
        statusUpdate = { status: "IN_PROGRESS" };
      } else {
        statusUpdate = { status: "PENDING" };
      }
    }

    await prisma.task.update({
      where: { id: taskId },
      data: {
        listId: newListId,
        ...statusUpdate,
      },
    });

    await prisma.taskHistory.create({
      data: {
        taskId,
        changedById: session.user.id,
        changeType: "MOVED",
        oldValue: task?.listId,
        newValue: newListId,
      },
    });

    revalidatePath(`/projects/${projectId}`);
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Failed to move task" };
  }
}

export async function deleteTask(id: string, projectId: string) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  try {
    await prisma.task.delete({
      where: { id },
    });

    revalidatePath(`/projects/${projectId}`);
    return { success: true };
  } catch {
    return { error: "Failed to delete task" };
  }
}

export async function getMyTasks(
  filter: "all" | "today" | "upcoming" | "overdue" | "nodate" = "all",
) {
  const session = await auth();
  if (!session?.user?.id) return [];

  const userId = session.user.id;
  const now = new Date();
  const startOfToday = new Date(now.setHours(0, 0, 0, 0));
  const endOfToday = new Date(now.setHours(23, 59, 59, 999));

  const whereClause: Prisma.TaskWhereInput = {
    assignedToId: userId,
    status: { not: "COMPLETED" },
  };

  if (filter === "today") {
    whereClause.dueDate = {
      gte: startOfToday,
      lte: endOfToday,
    };
  } else if (filter === "upcoming") {
    whereClause.dueDate = {
      gt: endOfToday,
    };
  } else if (filter === "overdue") {
    whereClause.dueDate = {
      lt: new Date(),
    };
  } else if (filter === "nodate") {
    whereClause.dueDate = null;
  }

  const tasks = await prisma.task.findMany({
    where: whereClause,
    include: {
      list: {
        // Include list to get project
        include: {
          project: { select: { name: true, id: true } },
        },
      },
      assignedTo: {
        select: { name: true },
      },
    },
    orderBy: { dueDate: "asc" },
  });

  // Flatten project name
  return tasks.map((t) => ({
    ...t,
    project: t.list.project,
  }));
}

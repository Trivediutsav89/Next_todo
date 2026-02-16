"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

const createProjectSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
});

export async function createProject(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const raw = {
    name: formData.get("name") as string,
    description: formData.get("description") as string,
  };

  const parsed = createProjectSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  try {
    const project = await prisma.project.create({
      data: {
        name: parsed.data.name,
        description: parsed.data.description,
        createdById: session.user.id,
        taskLists: {
          create: [
            { name: "To Do" },
            { name: "In Progress" },
            { name: "Done" },
          ],
        },
        members: {
          create: {
            userId: session.user.id,
          },
        },
      },
    });

    revalidatePath("/projects");
    revalidatePath("/dashboard");
    return { success: true, projectId: project.id };
  } catch (error) {
    console.error("Failed to create project:", error);
    return { error: "Failed to create project" };
  }
}

export async function deleteProject(projectId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) return { error: "Project not found" };

    if (project.createdById !== session.user.id) {
      const isAdmin = session.user.roles?.includes("ADMIN");
      if (!isAdmin) {
        return { error: "Unauthorized" };
      }
    }

    await prisma.project.delete({
      where: { id: projectId },
    });

    revalidatePath("/projects");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    return { error: "Failed to delete project" };
  }
}

export async function getProjects() {
  const session = await auth();
  if (!session?.user?.id) return [];

  const projects = await prisma.project.findMany({
    where: {
      OR: [
        { createdById: session.user.id },
        { members: { some: { userId: session.user.id } } },
      ],
    },
    include: {
      taskLists: {
        include: {
          _count: {
            select: { tasks: true },
          },
        },
      },
      _count: {
        select: {
          members: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Transform data to include total task count
  return projects.map((project) => {
    const totalTasks = project.taskLists.reduce(
      (sum, list) => sum + list._count.tasks,
      0,
    );
    return {
      ...project,
      _count: {
        tasks: totalTasks,
        members: project._count.members,
      },
    };
  });
}

export async function getProject(id: string) {
  const session = await auth();
  if (!session?.user?.id) return null;

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      taskLists: {
        include: {
          tasks: {
            include: {
              assignedTo: {
                select: { name: true }, // Removed image as it doesn't exist on User
              },
            },
            orderBy: { createdAt: "desc" },
          },
        },
        orderBy: { name: "asc" },
      },
      members: {
        include: {
          user: {
            select: { name: true }, // Removed image
          },
        },
      },
    },
  });

  if (!project) return null;

  // Check access
  const isMember = project.members.some((m) => m.userId === session.user.id);
  const isCreator = project.createdById === session.user.id;
  const isAdmin = session.user.roles?.includes("ADMIN");

  if (!isMember && !isCreator && !isAdmin) return null;

  const order = ["To Do", "In Progress", "Done"];
  const sortedLists = [...project.taskLists].sort((a, b) => {
    let indexA = order.indexOf(a.name);
    let indexB = order.indexOf(b.name);
    if (indexA === -1) indexA = 999;
    if (indexB === -1) indexB = 999;
    return indexA - indexB;
  });

  return { ...project, taskLists: sortedLists };
}

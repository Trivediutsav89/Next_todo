import { Prisma } from "@/lib/generated/prisma/client";

export type KanbanTask = Prisma.TaskGetPayload<{
  include: {
    assignedTo: {
      select: { name: true };
    };
  };
}>;

export type KanbanList = Prisma.TaskListGetPayload<{
  include: {
    tasks: {
      include: {
        assignedTo: {
          select: { name: true };
        };
      };
    };
  };
}>;

export type KanbanProject = Prisma.ProjectGetPayload<{
  include: {
    taskLists: {
      include: {
        tasks: {
          include: {
            assignedTo: {
              select: { name: true };
            };
          };
        };
      };
    };
    members: {
      include: {
        user: {
          select: { name: true };
        };
      };
    };
  };
}>;

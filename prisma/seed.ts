import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";
import { hashSync } from "bcryptjs";

const connectionString = `${process.env.DATABASE_URL}`;
const adapter = new PrismaPg({ connectionString, ssl: true });
const prisma = new PrismaClient({ adapter });

async function main() {
  // --- Roles ---
  const adminRole = await prisma.role.upsert({
    where: { name: "ADMIN" },
    update: {},
    create: { name: "ADMIN" },
  });

  const userRole = await prisma.role.upsert({
    where: { name: "USER" },
    update: {},
    create: { name: "USER" },
  });

  // --- Users ---
  const admin = await prisma.user.upsert({
    where: { email: "admin@todoist.com" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@todoist.com",
      passwordHash: hashSync("admin123", 10),
    },
  });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: admin.id, roleId: adminRole.id } },
    update: {},
    create: { userId: admin.id, roleId: adminRole.id },
  });

  const user1 = await prisma.user.upsert({
    where: { email: "john@todoist.com" },
    update: {},
    create: {
      name: "John Doe",
      email: "john@todoist.com",
      passwordHash: hashSync("user1234", 10),
    },
  });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: user1.id, roleId: userRole.id } },
    update: {},
    create: { userId: user1.id, roleId: userRole.id },
  });

  const user2 = await prisma.user.upsert({
    where: { email: "jane@todoist.com" },
    update: {},
    create: {
      name: "Jane Smith",
      email: "jane@todoist.com",
      passwordHash: hashSync("user1234", 10),
    },
  });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: user2.id, roleId: userRole.id } },
    update: {},
    create: { userId: user2.id, roleId: userRole.id },
  });

  // --- Projects ---
  const project1 = await prisma.project.upsert({
    where: { id: "seed-project-1" },
    update: {},
    create: {
      id: "seed-project-1",
      name: "Website Redesign",
      description:
        "Complete overhaul of the company website with modern design and improved UX.",
      createdById: admin.id,
    },
  });

  await prisma.projectMember.upsert({
    where: { projectId_userId: { projectId: project1.id, userId: admin.id } },
    update: {},
    create: { projectId: project1.id, userId: admin.id },
  });
  await prisma.projectMember.upsert({
    where: { projectId_userId: { projectId: project1.id, userId: user1.id } },
    update: {},
    create: { projectId: project1.id, userId: user1.id },
  });

  const project2 = await prisma.project.upsert({
    where: { id: "seed-project-2" },
    update: {},
    create: {
      id: "seed-project-2",
      name: "Mobile App MVP",
      description:
        "Build the first version of the mobile application for iOS and Android.",
      createdById: user1.id,
    },
  });

  await prisma.projectMember.upsert({
    where: { projectId_userId: { projectId: project2.id, userId: user1.id } },
    update: {},
    create: { projectId: project2.id, userId: user1.id },
  });
  await prisma.projectMember.upsert({
    where: { projectId_userId: { projectId: project2.id, userId: user2.id } },
    update: {},
    create: { projectId: project2.id, userId: user2.id },
  });

  // --- Task Lists ---
  const todoList1 = await prisma.taskList.upsert({
    where: { id: "seed-list-p1-todo" },
    update: {},
    create: { id: "seed-list-p1-todo", projectId: project1.id, name: "To Do" },
  });
  const inProgressList1 = await prisma.taskList.upsert({
    where: { id: "seed-list-p1-progress" },
    update: {},
    create: {
      id: "seed-list-p1-progress",
      projectId: project1.id,
      name: "In Progress",
    },
  });
  const doneList1 = await prisma.taskList.upsert({
    where: { id: "seed-list-p1-done" },
    update: {},
    create: { id: "seed-list-p1-done", projectId: project1.id, name: "Done" },
  });

  const todoList2 = await prisma.taskList.upsert({
    where: { id: "seed-list-p2-todo" },
    update: {},
    create: { id: "seed-list-p2-todo", projectId: project2.id, name: "To Do" },
  });
  const inProgressList2 = await prisma.taskList.upsert({
    where: { id: "seed-list-p2-progress" },
    update: {},
    create: {
      id: "seed-list-p2-progress",
      projectId: project2.id,
      name: "In Progress",
    },
  });
  await prisma.taskList.upsert({
    where: { id: "seed-list-p2-done" },
    update: {},
    create: { id: "seed-list-p2-done", projectId: project2.id, name: "Done" },
  });

  // --- Tasks ---
  const task1 = await prisma.task.upsert({
    where: { id: "seed-task-1" },
    update: {},
    create: {
      id: "seed-task-1",
      listId: todoList1.id,
      assignedToId: user1.id,
      title: "Design new homepage",
      description: "Create wireframes and mockups for the new homepage layout.",
      priority: "HIGH",
      status: "PENDING",
      dueDate: new Date("2026-03-15"),
    },
  });

  await prisma.task.upsert({
    where: { id: "seed-task-2" },
    update: {},
    create: {
      id: "seed-task-2",
      listId: inProgressList1.id,
      assignedToId: admin.id,
      title: "Set up CI/CD pipeline",
      description:
        "Configure GitHub Actions for automated testing and deployment.",
      priority: "MEDIUM",
      status: "IN_PROGRESS",
      dueDate: new Date("2026-03-01"),
    },
  });

  await prisma.task.upsert({
    where: { id: "seed-task-3" },
    update: {},
    create: {
      id: "seed-task-3",
      listId: doneList1.id,
      assignedToId: user1.id,
      title: "Gather design requirements",
      description: "Interview stakeholders and collect design requirements.",
      priority: "LOW",
      status: "COMPLETED",
    },
  });

  await prisma.task.upsert({
    where: { id: "seed-task-4" },
    update: {},
    create: {
      id: "seed-task-4",
      listId: todoList2.id,
      assignedToId: user2.id,
      title: "Set up React Native project",
      description:
        "Initialize the React Native project with TypeScript template.",
      priority: "HIGH",
      status: "PENDING",
      dueDate: new Date("2026-03-10"),
    },
  });

  await prisma.task.upsert({
    where: { id: "seed-task-5" },
    update: {},
    create: {
      id: "seed-task-5",
      listId: inProgressList2.id,
      assignedToId: user1.id,
      title: "Design app navigation",
      description: "Create navigation flow and implement tab-based navigation.",
      priority: "MEDIUM",
      status: "IN_PROGRESS",
      dueDate: new Date("2026-03-20"),
    },
  });

  // --- Comments ---
  await prisma.taskComment.upsert({
    where: { id: "seed-comment-1" },
    update: {},
    create: {
      id: "seed-comment-1",
      taskId: task1.id,
      userId: admin.id,
      content:
        "Let's use a modern glassmorphism approach for the hero section.",
    },
  });

  await prisma.taskComment.upsert({
    where: { id: "seed-comment-2" },
    update: {},
    create: {
      id: "seed-comment-2",
      taskId: task1.id,
      userId: user1.id,
      content: "I'll have the initial wireframes ready by end of this week.",
    },
  });

  // --- Task History ---
  await prisma.taskHistory.create({
    data: {
      taskId: task1.id,
      changedById: admin.id,
      changeType: "CREATED",
      newValue: "Task created",
    },
  });

  console.log("✅ Seed completed successfully!");
  console.log(
    "Users: admin@todoist.com (admin123), john@todoist.com (user1234), jane@todoist.com (user1234)",
  );
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

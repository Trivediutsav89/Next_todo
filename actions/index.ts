"use server";

export { login, register, logout } from "./auth";
export {
  createProject,
  deleteProject,
  getProjects,
  getProject,
} from "./projects";
export { getDashboardStats } from "./dashboard";
export {
  createTask,
  updateTask,
  moveTask,
  deleteTask,
  getMyTasks,
} from "./tasks";
export { getUsers, updateUserRole, deleteUser } from "./admin";
export { search } from "./search";

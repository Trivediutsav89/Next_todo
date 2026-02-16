# Agent Guide - Advanced Todo & Project Management System

This document serves as the primary reference for the "Advanced Todo & Project Management System". It synthesizes the technical requirements from `prompt.md` and the functional descriptions from `description.md`.

## Project Overview

This project is a full-stack web application designed for comprehensive project and task management. It features a modern, responsive UI with a Kanban board, role-based access control, and real-time updates.

### Core Goals

- **Productivity**: Streamline workflows with intuitive task management.
- **Collaboration**: Enable team cooperation through shared projects and comments.
- **Visibility**: Provide clear insights via dashboards and analytics.

---

## Tech Stack

**Frontend**

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS, ShadCN UI (Components)
- **State Management**: Zustand or Context API
- **Forms**: React Hook Form + Zod Validation

**Backend**

- **Database**: PostgreSQL (Neon/Supabase recommended)
- **ORM**: Prisma ORM
- **Authentication**: NextAuth.js (v5) or JWT-based auth
- **Security**: Bcrypt for password hashing

**DevOps & Tooling**

- **Linting**: ESLint
- **Formatting**: Prettier
- **Package Manager**: npm/pnpm/yarn

---

## Architecture & Design Patterns

### Structure

- **App Router**: File-system based routing.
- **Clean Architecture**: Separation of concerns (UI, Business Logic, Data Access).
- **Server Actions**: For form submissions and data mutations.
- **API Routes**: For external access or complex logic not suitable for Server Actions.

### Best Practices

- **SOLID Principles**: Adherence to software design principles.
- **Typed Responses**: Centralized API response formatting.
- **Error Handling**: Graceful error management (try/catch blocks).
- **Security**: Middleware for route protection (RBAC).

---

## Core Features

1.  **Authentication & Authorization**
    - Login/Registration with secure password hashing.
    - Role-Based Access Control (Admin, User).
    - Protected routes via Middleware.

2.  **Dashboard**
    - "My Assigned Tasks" view.
    - Recent project activity feed.
    - Task statistics (completed, pending, overdue).
    - Quick task creation widget.

3.  **Project Management**
    - CRUD operations for Projects.
    - Search & Filter functionality.
    - Member management (Add/Remove members).
    - Project Details view.

4.  **Task Management (Kanban)**
    - Drag-and-Drop Kanban Board (Pending -> In Progress -> Completed).
    - Task Creation/Editing with Rich Text (optional) or standard inputs.
    - Priority levels (Low, Medium, High).
    - Due dates and Status tracking.
    - Task History (Change logs).
    - Comments system.

5.  **User & Role Management (Admin)**
    - User CRUD.
    - Role assignment and permission management.

6.  **Advanced Search & Filtering**
    - Global search across projects and tasks.
    - Filters by Priority, Assignee, Due Date.

---

## Database Schema (Prisma)

The application uses a relational database model detailed below.

### Tables

- **Users**: `UserID`, `UserName`, `Email`, `PasswordHash`, `CreatedAt`.
- **Roles**: `RoleID`, `RoleName` (e.g., 'Admin', 'User').
- **UserRoles**: `UserRoleID`, `UserID` (FK), `RoleID` (FK).
- **Projects**: `ProjectID`, `ProjectName`, `Description`, `CreatedBy` (FK), `CreatedAt`.
- **TaskLists**: `ListID`, `ProjectID` (FK), `ListName`.
- **Tasks**: `TaskID`, `ListID` (FK), `AssignedTo` (FK), `Title`, `Description`, `Priority` (Enum), `Status` (Enum), `DueDate`, `CreatedAt`.
- **TaskComments**: `CommentID`, `TaskID` (FK), `UserID` (FK), `CommentText`, `CreatedAt`.
- **TaskHistory**: `HistoryID`, `TaskID` (FK), `ChangedBy` (FK), `ChangeType`, `ChangeTime`.

### Key Relationships

- Users <-> Roles (Many-to-Many via UserRoles)
- Users -> Projects (One-to-Many, creator)
- Projects -> TaskLists (One-to-Many)
- TaskLists -> Tasks (One-to-Many)
- Tasks -> Users (AssignedTo)
- Tasks -> TaskComments (One-to-Many)
- Tasks -> TaskHistory (One-to-Many)

---

## Development Workflow

1.  **Setup**:
    - Clone repo.
    - Install dependencies (`npm install`).
    - Configure `.env` (DB_URL, AUTH_SECRET, etc.).
    - Run partial migrations (`npx prisma migrate dev`).

2.  **Coding Standards**:
    - Use functional components.
    - Strict typing (avoid `any`).
    - Comments only where logic is complex.

3.  **Verification**:
    - Ensure all CRUD operations work.
    - Verify RBAC enforcement.
    - Test Drag-and-Drop persistence.
    - Check responsiveness on mobile/tablet.

---

## Implementation Checklist

- [ ] Project Setup & Config
- [ ] Database Schema & Migrations
- [ ] Authentication System (NextAuth)
- [ ] Layout & Navigation (Sidebar/Navbar)
- [ ] Dashboard Implementation
- [ ] Project Module (List, Create, Edit, Delete)
- [ ] Task Module (Kanban Board, Drag-n-Drop)
- [ ] Task Details (Comments, History)
- [ ] User Management (Admin Panel)
- [ ] Search & Filters
- [ ] Final Polish & UI Review

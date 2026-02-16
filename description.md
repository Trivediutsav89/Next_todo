Todo List
Project Description
This To-Do List Application is a project and task management system that enables users to securely log in, manage projects, and track tasks through dashboards, Kanban boards, and detailed task views. It supports team collaboration with features like role-based access, comments, task history, advanced search, and analytics. The app helps users streamline workflow, improve productivity, and monitor overall project progress.
Screens List

1. Login & Registration
   User authentication
   New user registration
2. Dashboard
   My assigned tasks
   Recent project activity
   Task statistics overview
   Quick task creation
3. Project List
   All projects overview
   Create new project
   Project search and filter
4. Project Details
   Project information and description
   Task lists within project
   Project member management
5. Task Board (Kanban View)
   Task lists as columns (Pending, In Progress, Completed)
   Drag-and-drop task movement
   Visual task status tracking
6. Task Create/Edit Form
   Task title, description, priority
   Assign to team members
   Set due dates and status
   Select task list
7. Task Detail View
   Complete task information
   Comments section
   Change history timeline
   Assignee and due date details
8. User & Role Management
   User list with roles
   Add/edit users
   Assign roles to users
   Manage permissions
9. My Tasks
   Personal task overview
   Filter by status and due date
   Quick status updates
10. Task Search & Filters
    Advanced search across projects
    Filter by priority, assignee, due date
    Save frequent searches
11. User Profile & Settings
    Personal information management
    Password change
12. Reports & Analytics (Optional)
    Task completion metrics
    Team workload distribution
    Project progress tracking

Database
Table Column DataType Constraints Remarks
Users
UserID INT PK, IDENTITY(1,1) Unique user ID
UserName VARCHAR(50) NOT NULL, UNIQUE Username
Email VARCHAR(100) NOT NULL, UNIQUE User email address
PasswordHash VARCHAR(255) NOT NULL Password hash (for security)
CreatedAt DATETIME DEFAULT GETDATE() Account creation date
Roles
RoleID INT PK, IDENTITY(1,1) Unique role ID
RoleName VARCHAR(50) NOT NULL, UNIQUE Role name (Admin, User, etc.)
UserRoles
UserRoleID INT PK, IDENTITY(1,1) Unique User Role ID
UserID INT FK → Users(UserID) Linked user ID
RoleID INT FK → Roles(RoleID) Linked role ID
Projects
ProjectID INT PK, IDENTITY(1,1) Unique project ID
ProjectName VARCHAR(100) NOT NULL Project title
Description VARCHAR(255) NULL Project description
CreatedBy INT FK → Users(UserID) Project creator
CreatedAt DATETIME DEFAULT GETDATE() Creation timestamp
TaskLists
ListID INT PK, IDENTITY(1,1) Task list ID
ProjectID INT FK → Projects(ProjectID) Linked project
ListName VARCHAR(100) NOT NULL Task list name
Tasks
TaskID INT PK, IDENTITY(1,1) Task ID
ListID INT FK → TaskLists(ListID) Related list
AssignedTo INT FK → Users(UserID) Assigned user ID
Title VARCHAR(100) NOT NULL Task title
Description VARCHAR(255) NULL Task details
Priority VARCHAR(10) CHECK IN ('Low','Medium','High') Task priority level
Status VARCHAR(20) CHECK IN ('Pending','In Progress','Completed') Current task status
DueDate DATE NULL Due date of the task
CreatedAt DATETIME DEFAULT GETDATE() Task creation date
TaskComments
CommentID INT PK, IDENTITY(1,1) Comment ID
TaskID INT FK → Tasks(TaskID) Related task
UserID INT FK → Users(UserID) User who commented
CommentText VARCHAR(255) NOT NULL Comment text
CreatedAt DATETIME DEFAULT GETDATE() Comment time
TaskHistory
HistoryID INT PK, IDENTITY(1,1) History record ID
TaskID INT FK → Tasks(TaskID) Linked task
ChangedBy INT FK → Users(UserID) Who made the change
ChangeType VARCHAR(50) NOT NULL Type of change
ChangeTime DATETIME DEFAULT GETDATE() Change timestamp

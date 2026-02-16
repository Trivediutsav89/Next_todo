"use client";

import { useEffect, useState } from "react";
import { getMyTasks, updateTask } from "@/actions/tasks";
import { TaskCard } from "@/components/projects/task-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"; // Using Tabs for filters
import { Button } from "@/components/ui/button";
import { Calendar, Clock, Inbox, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";

import { Prisma } from "@/lib/generated/prisma/client";

type TaskWithProject = Prisma.TaskGetPayload<{
  include: {
    list: {
      include: {
        project: { select: { name: true; id: true } };
      };
    };
    assignedTo: {
      select: { name: true };
    };
  };
}> & { project: { name: string; id: string } };

function MyTaskItem({
  task,
  onUpdate,
}: {
  task: TaskWithProject;
  onUpdate: () => void;
}) {
  return (
    <div className="flex items-center justify-between p-4 border rounded-lg bg-card hover:bg-muted/50 transition-colors group">
      <div className="flex items-start gap-3">
        {/* Checkbox-like button to complete */}
        <button
          onClick={async () => {
            await updateTask(task.id, task.project.id, { status: "COMPLETED" });
            onUpdate();
          }}
          className="mt-1 h-5 w-5 rounded-full border-2 border-muted-foreground hover:bg-primary hover:border-primary transition-colors flex items-center justify-center"
          title="Mark as completed"
        />
        <div>
          <h4 className="font-medium text-sm">{task.title}</h4>
          {task.description && (
            <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
              {task.description}
            </p>
          )}
          <div className="flex items-center gap-2 mt-2">
            {task.project && (
              <Badge
                variant="outline"
                className="text-[10px] font-normal text-muted-foreground"
              >
                {task.project.name}
              </Badge>
            )}
            {task.dueDate && (
              <span
                className={`text-[10px] flex items-center ${new Date(task.dueDate) < new Date() ? "text-red-500" : "text-muted-foreground"}`}
              >
                <Calendar className="mr-1 h-3 w-3" />
                {format(new Date(task.dueDate), "MMM d")}
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="text-xs text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
        {task.priority}
      </div>
    </div>
  );
}

export default function MyTasksPage() {
  const [tasks, setTasks] = useState<TaskWithProject[]>([]);
  const [filter, setFilter] = useState<
    "all" | "today" | "upcoming" | "overdue" | "nodate"
  >("all");
  const [loading, setLoading] = useState(true);

  async function loadTasks() {
    setLoading(true);
    const data = await getMyTasks(filter);
    setTasks(data);
    setLoading(false);
  }

  useEffect(() => {
    loadTasks();
  }, [filter]);

  return (
    <div className="flex flex-col h-full bg-background p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">My Tasks</h1>
        <div className="text-muted-foreground text-sm">
          {tasks.length} tasks
        </div>
      </div>

      <Tabs
        defaultValue="all"
        onValueChange={(v) =>
          setFilter(v as "all" | "today" | "upcoming" | "overdue" | "nodate")
        }
        className="w-full"
      >
        <TabsList className="mb-4">
          <TabsTrigger value="all" className="flex items-center gap-2">
            <Inbox className="h-4 w-4" /> All
          </TabsTrigger>
          <TabsTrigger value="today" className="flex items-center gap-2">
            <Clock className="h-4 w-4" /> Today
          </TabsTrigger>
          <TabsTrigger value="upcoming" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" /> Upcoming
          </TabsTrigger>
          <TabsTrigger
            value="overdue"
            className="flex items-center gap-2 text-red-500 data-[state=active]:text-red-600"
          >
            <AlertCircle className="h-4 w-4" /> Overdue
          </TabsTrigger>
          <TabsTrigger value="nodate">No Date</TabsTrigger>
        </TabsList>

        <div className="space-y-2">
          {loading ? (
            <div className="text-center py-10 text-muted-foreground">
              Loading tasks...
            </div>
          ) : tasks.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground border border-dashed rounded-lg bg-muted/20">
              No tasks found.
            </div>
          ) : (
            <div className="grid gap-2">
              {tasks.map((task) => (
                <MyTaskItem key={task.id} task={task} onUpdate={loadTasks} />
              ))}
            </div>
          )}
        </div>
      </Tabs>
    </div>
  );
}

"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Calendar } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";
import { EditTaskSheet } from "./edit-task-sheet";

import { KanbanTask } from "@/types/kanban";

interface TaskCardProps {
  task: KanbanTask;
  projectId: string;
}

const PRIORITY_COLORS = {
  LOW: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  MEDIUM: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300",
  HIGH: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
};

export function TaskCard({ task, projectId }: TaskCardProps) {
  const [showEditSheet, setShowEditSheet] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: "Task",
      task,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="opacity-30 p-2 rounded-lg border-2 border-primary border-dashed h-[100px] bg-muted/50"
      />
    );
  }

  return (
    <>
      <Card
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        onClick={() => setShowEditSheet(true)}
        className="cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow group animate-in fade-in zoom-in-95 duration-200 hover:ring-2 hover:ring-primary/20 relative"
      >
        <CardHeader className="p-3 pb-0 space-y-0">
          <div className="flex justify-between items-start">
            <Badge
              variant="secondary"
              className={`text-[10px] px-1.5 py-0 ${PRIORITY_COLORS[task.priority]}`}
            >
              {task.priority}
            </Badge>
            {task.assignedTo && (
              <Avatar className="h-5 w-5 border border-background">
                <AvatarFallback className="text-[9px] bg-primary/10 text-primary">
                  {task.assignedTo.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-3 pt-2">
          <p className="font-medium text-sm leading-tight text-card-foreground line-clamp-2">
            {task.title}
          </p>
        </CardContent>
        {task.dueDate && (
          <CardFooter className="p-3 pt-0">
            <div
              className={`text-[10px] flex items-center ${new Date(task.dueDate) < new Date() ? "text-red-500 font-medium" : "text-muted-foreground"}`}
            >
              <Calendar className="mr-1 h-3 w-3" />
              {format(new Date(task.dueDate), "MMM d")}
            </div>
          </CardFooter>
        )}
      </Card>

      <EditTaskSheet
        task={task}
        projectId={projectId}
        open={showEditSheet}
        onOpenChange={setShowEditSheet}
      />
    </>
  );
}

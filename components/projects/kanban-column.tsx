import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";
import { TaskCard } from "./task-card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { CreateTaskDialog } from "./create-task-dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

import { KanbanList } from "@/types/kanban";

interface KanbanColumnProps {
  column: KanbanList;
  projectId: string;
  lists: { id: string; name: string }[];
}

export function KanbanColumn({ column, projectId, lists }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: {
      type: "Column",
      column,
    },
  });

  return (
    <div className="flex flex-col h-full min-w-[280px] w-[280px] md:w-[320px] select-none">
      <div className="mb-3 flex items-center justify-between px-1">
        <h3 className="font-semibold text-sm text-foreground/80 uppercase tracking-widest flex items-center gap-2">
          {column.name}
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-secondary px-1.5 text-[10px] font-medium text-secondary-foreground">
            {column.tasks.length}
          </span>
        </h3>
        <div className="flex items-center gap-1">
          {/* Quick add button */}
          <CreateTaskDialog
            projectId={projectId}
            lists={lists}
            defaultListId={column.id}
            trigger={
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 text-muted-foreground hover:text-foreground"
              >
                <Plus className="h-4 w-4" />
              </Button>
            }
          />
        </div>
      </div>

      <div
        ref={setNodeRef}
        className={cn(
          "flex-1 rounded-xl bg-muted/50 p-2 border transition-all h-[calc(100%-40px)] flex flex-col",
          isOver
            ? "bg-muted/80 border-primary/20 ring-2 ring-primary/10"
            : "border-border/40 hover:border-border/60",
        )}
      >
        <ScrollArea className="flex-1 h-full pr-2 -mr-2">
          <div className="flex flex-col gap-3 min-h-[50px] pb-4">
            <SortableContext
              items={column.tasks.map((t) => t.id)}
              strategy={verticalListSortingStrategy}
            >
              {column.tasks.map((task) => (
                <TaskCard key={task.id} task={task} projectId={projectId} />
              ))}
            </SortableContext>

            {column.tasks.length === 0 && (
              <div className="flex items-center justify-center h-20 border border-dashed border-muted-foreground/20 rounded-lg text-xs text-muted-foreground/50">
                Droppable Area
              </div>
            )}

            <CreateTaskDialog
              projectId={projectId}
              lists={lists}
              defaultListId={column.id}
              trigger={
                <Button
                  variant="ghost"
                  className="w-full justify-start text-muted-foreground hover:text-foreground hover:bg-background/50 h-9 text-sm"
                >
                  <Plus className="mr-2 h-3.5 w-3.5" />
                  Add Task
                </Button>
              }
            />
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}

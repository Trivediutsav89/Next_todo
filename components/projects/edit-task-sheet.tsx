"use client";

import { toast } from "sonner";

import { useState, useEffect } from "react";
import { updateTask, deleteTask } from "@/actions/tasks";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface EditTaskSheetProps {
  task: {
    id: string;
    title: string;
    description: string | null;
    priority: "LOW" | "MEDIUM" | "HIGH";
    dueDate: Date | null;
    listId: string;
  };
  projectId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditTaskSheet({
  task,
  projectId,
  open,
  onOpenChange,
}: EditTaskSheetProps) {
  const [date, setDate] = useState<Date | undefined>(
    task.dueDate ? new Date(task.dueDate) : undefined,
  );
  const [loading, setLoading] = useState(false);

  // Sync state when task changes (optimistic updates might change properties?)
  useEffect(() => {
    if (open) {
      setDate(task.dueDate ? new Date(task.dueDate) : undefined);
    }
  }, [task, open]);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    if (date) {
      formData.set("dueDate", date.toISOString());
    }

    // We need to extract values manually because select/date might not be in formData automatically if controlled?
    // Native select works with name. Popover date needs hidden input or explicit append.
    // Sheet content is inside form.

    // formData.get("priority") works if Select has name. ShadCN Select does not use native select under the hood directly for form submission unless wrapped or using hidden input.
    // ShadCN Select uses Radix UI Select. It renders a hidden input! So standard form submission works.

    const data = {
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      priority: formData.get("priority"),
      dueDate: date ? date.toISOString() : null,
    };

    const result = await updateTask(task.id, projectId, data); // We need projectId for revalidation
    setLoading(false);

    if (result?.success) {
      toast.success("Task updated");
      onOpenChange(false);
    } else {
      toast.error("Failed to update task");
    }
  }

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this task?")) return;
    setLoading(true);
    const result = await deleteTask(task.id, projectId);
    setLoading(false);
    if (result?.success) {
      toast.success("Task deleted");
      onOpenChange(false);
    } else {
      toast.error(result?.error || "Failed to delete task");
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-[500px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Edit Task</SheetTitle>
          <SheetDescription>Make changes to your task here.</SheetDescription>
        </SheetHeader>
        <form action={handleSubmit} className="space-y-6 pt-6">
          <div className="grid gap-2">
            <Label htmlFor="edit-title">Task Title</Label>
            <Input
              id="edit-title"
              name="title"
              defaultValue={task.title}
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="edit-description">Description</Label>
            <Textarea
              id="edit-description"
              name="description"
              defaultValue={task.description || ""}
              className="min-h-[100px]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-priority">Priority</Label>
              <Select name="priority" defaultValue={task.priority}>
                <SelectTrigger id="edit-priority">
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="LOW">Low</SelectItem>
                  <SelectItem value="MEDIUM">Medium</SelectItem>
                  <SelectItem value="HIGH">High</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label>Due Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !date && "text-muted-foreground",
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <SheetFooter className="flex-col sm:flex-row gap-2 pt-4 border-t">
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={loading}
              className="sm:mr-auto"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </Button>
            <Button type="submit" disabled={loading}>
              Save Changes
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}

import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { CalendarDays, CheckSquare, Users } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface ProjectCardProps {
  project: {
    id: string;
    name: string;
    description: string | null;
    createdAt: Date;
    _count: {
      tasks: number;
      members: number;
    };
  };
}

export function ProjectCard({ project }: ProjectCardProps) {
  // Mock progress for now as we don't fetch completed count in list view yet
  // Or we update getProjects to include it?
  // Let's just show task count for now.

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="flex items-start justify-between">
          <CardTitle className="line-clamp-1">{project.name}</CardTitle>
          <Badge variant="secondary" className="ml-2 shrink-0">
            Active
          </Badge>
        </div>
        <CardDescription className="line-clamp-2 min-h-[40px]">
          {project.description || "No description"}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
          <div className="flex items-center">
            <CheckSquare className="mr-1 h-3 w-3" />
            {project._count.tasks} Tasks
          </div>
          <div className="flex items-center">
            <Users className="mr-1 h-3 w-3" />
            {project._count.members} Members
          </div>
        </div>
        <div className="mt-4 space-y-2">
          {/* Progress placeholder if needed */}
        </div>
      </CardContent>
      <CardFooter className="border-t bg-muted/50 p-4">
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center text-xs text-muted-foreground">
            <CalendarDays className="mr-1 h-3 w-3" />
            {formatDistanceToNow(new Date(project.createdAt), {
              addSuffix: true,
            })}
          </div>
          <Button asChild size="sm" variant="outline">
            <Link href={`/projects/${project.id}`}>View</Link>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}

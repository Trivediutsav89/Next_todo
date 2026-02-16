import { getProject } from "@/actions/projects";
import { KanbanBoard } from "@/components/projects/kanban-board";
import { notFound } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface ProjectPageProps {
  params: {
    id: string;
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { id } = await params;
  const project = await getProject(id);

  if (!project) return notFound();

  return (
    <div className="flex flex-col h-full bg-background">
      <div className="border-b px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{project.name}</h1>
          {project.description && (
            <p className="text-sm text-muted-foreground">
              {project.description}
            </p>
          )}
        </div>
        <div className="flex items-center gap-4">
          <div className="flex -space-x-2">
            {project.members.map((m) => (
              <Avatar
                key={m.userId}
                className="border-2 border-background h-8 w-8"
              >
                <AvatarFallback>{m.user.name.charAt(0)}</AvatarFallback>
              </Avatar>
            ))}
          </div>
          {/* Create Task Button */}
          {/* Placeholder for now */}
        </div>
      </div>

      <div className="flex-1 p-6 h-full overflow-hidden">
        <Tabs defaultValue="board" className="h-full flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <TabsList>
              <TabsTrigger value="board">Board</TabsTrigger>
              <TabsTrigger value="list">List</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="board" className="flex-1 h-full overflow-hidden">
            <KanbanBoard project={project} />
          </TabsContent>
          <TabsContent value="list">
            <div className="p-4 border rounded-lg text-muted-foreground text-center">
              List view (Coming Soon)
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

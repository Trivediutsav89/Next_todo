"use client";

import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
  defaultDropAnimationSideEffects,
  DropAnimation,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { KanbanColumn } from "./kanban-column";
import { TaskCard } from "./task-card";
import { moveTask } from "@/actions/tasks";

import { KanbanProject, KanbanTask, KanbanList } from "@/types/kanban";

interface KanbanBoardProps {
  project: KanbanProject;
}

const dropAnimation: DropAnimation = {
  sideEffects: defaultDropAnimationSideEffects({
    styles: {
      active: {
        opacity: "0.5",
      },
    },
  }),
};

export function KanbanBoard({ project }: KanbanBoardProps) {
  const [lists, setLists] = useState<KanbanList[]>(project.taskLists);
  const [activeTask, setActiveTask] = useState<KanbanTask | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 }, // Better for drag start
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function findTaskContainer(id: string) {
    if (lists.some((l) => l.id === id)) return id;
    const list = lists.find((l) => l.tasks.some((t) => t.id === id));
    return list?.id;
  }

  function handleDragStart(event: DragStartEvent) {
    const { active } = event;
    const taskId = active.id as string;
    const list = lists.find((l) => l.tasks.some((t) => t.id === taskId));
    const task = list?.tasks.find((t) => t.id === taskId);
    setActiveTask((task as KanbanTask) || null);
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    const overId = over?.id;

    if (!overId || active.id === overId) return;

    const activeContainer = findTaskContainer(active.id as string);
    const overContainer = findTaskContainer(overId as string);

    if (
      !activeContainer ||
      !overContainer ||
      activeContainer === overContainer
    ) {
      return;
    }

    // Moving between columns logic for optimistic UI
    setLists((prev) => {
      const activeListIndex = prev.findIndex((l) => l.id === activeContainer);
      const overListIndex = prev.findIndex((l) => l.id === overContainer);

      const newLists = [...prev];
      const activeList = newLists[activeListIndex];
      const overList = newLists[overListIndex];

      const activeTaskIndex = activeList.tasks.findIndex(
        (t) => t.id === active.id,
      );
      const activeTask = activeList.tasks[activeTaskIndex];

      if (!activeTask) return prev; // Safety check

      // Remove from old list
      const newActiveListTasks = [...activeList.tasks];
      newActiveListTasks.splice(activeTaskIndex, 1);

      const newActiveList = { ...activeList, tasks: newActiveListTasks };

      // Add to new list
      const newOverListTasks = [...overList.tasks];
      const isOverColumn = overContainer === overId;

      if (isOverColumn) {
        newOverListTasks.push({ ...activeTask, listId: overContainer });
      } else {
        const overTaskIndex = overList.tasks.findIndex((t) => t.id === overId);
        const isBelowOverItem =
          over &&
          active.rect.current.translated &&
          active.rect.current.translated.top > over.rect.top + over.rect.height;
        const modifier = isBelowOverItem ? 1 : 0;
        const newIndex =
          overTaskIndex >= 0
            ? overTaskIndex + modifier
            : newOverListTasks.length + 1;

        newOverListTasks.splice(newIndex, 0, {
          ...activeTask,
          listId: overContainer,
        });
      }

      const newOverList = { ...overList, tasks: newOverListTasks };

      newLists[activeListIndex] = newActiveList;
      newLists[overListIndex] = newOverList;

      return newLists;
    });
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    const overId = over?.id;

    if (!overId) {
      setActiveTask(null);
      return;
    }

    // Find where it ended up
    const activeContainer = findTaskContainer(active.id as string);
    const overContainer = findTaskContainer(overId as string);

    if (activeContainer && overContainer && activeContainer !== overContainer) {
      await moveTask(active.id as string, overContainer, project.id);
    }

    setActiveTask(null);
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex h-full gap-6 overflow-x-auto pb-6 px-2 snap-x">
        {lists.map((list) => (
          <KanbanColumn
            key={list.id}
            column={list}
            projectId={project.id}
            lists={lists.map((l) => ({ id: l.id, name: l.name }))}
          />
        ))}
      </div>
      <DragOverlay dropAnimation={dropAnimation}>
        {activeTask ? (
          <TaskCard task={activeTask} projectId={project.id} />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

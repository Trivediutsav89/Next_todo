"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";

interface ActivityItem {
  id: string;
  changeType: string;
  newValue: string | null;
  changedAt: Date;
  task: {
    title: string;
  };
  changedBy: {
    name: string;
    email: string;
  };
}

interface RecentActivityProps {
  activity: ActivityItem[];
}

export function RecentActivity({ activity }: RecentActivityProps) {
  return (
    <Card className="col-span-4 md:col-span-3 lg:col-span-3">
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-8">
          {activity.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No recent activity found.
            </p>
          ) : (
            activity.map((item) => (
              <div key={item.id} className="flex items-center">
                <Avatar className="h-9 w-9">
                  <AvatarFallback className="bg-primary/10 text-primary">
                    {item.changedBy.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="ml-4 space-y-1">
                  <p className="text-sm font-medium leading-none">
                    {item.changedBy.name}{" "}
                    <span className="text-muted-foreground font-normal">
                      {item.changeType.toLowerCase().replace("_", " ")}
                    </span>{" "}
                    {item.task.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(item.changedAt), {
                      addSuffix: true,
                    })}
                  </p>
                </div>
                {item.newValue && (
                  <div className="ml-auto text-xs font-medium bg-secondary px-2 py-1 rounded-md max-w-[120px] truncate">
                    {item.newValue}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

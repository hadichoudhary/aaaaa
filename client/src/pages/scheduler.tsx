import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Play, Pause, Trash2 } from "lucide-react";

export default function Scheduler() {
  //todo: remove mock functionality
  const scheduledWorkflows = [
    {
      id: 1,
      name: "LinkedIn Daily Post",
      schedule: "Every day at 9:00 AM",
      nextRun: "Tomorrow at 9:00 AM",
      active: true,
    },
    {
      id: 2,
      name: "Twitter Thread Generator",
      schedule: "Mon, Wed, Fri at 2:00 PM",
      nextRun: "Wednesday at 2:00 PM",
      active: true,
    },
    {
      id: 3,
      name: "Instagram Stories",
      schedule: "Every 6 hours",
      nextRun: "Today at 6:00 PM",
      active: false,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-semibold">Scheduler</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Schedule your workflows to run automatically
        </p>
      </div>

      <div className="grid gap-4">
        {scheduledWorkflows.map((workflow) => (
          <Card key={workflow.id} data-testid={`card-schedule-${workflow.id}`}>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted">
                  <Calendar className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-base truncate">{workflow.name}</CardTitle>
                  <div className="flex items-center gap-2 mt-1">
                    <Clock className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">{workflow.schedule}</span>
                  </div>
                </div>
                {workflow.active ? (
                  <Badge variant="default">Active</Badge>
                ) : (
                  <Badge variant="secondary">Paused</Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <div className="text-sm">
                <span className="text-muted-foreground">Next run: </span>
                <span className="font-medium">{workflow.nextRun}</span>
              </div>
              <div className="flex items-center gap-2">
                {workflow.active ? (
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                    data-testid="button-pause-schedule"
                  >
                    <Pause className="h-4 w-4" />
                    Pause
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                    data-testid="button-resume-schedule"
                  >
                    <Play className="h-4 w-4" />
                    Resume
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  data-testid="button-delete-schedule"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

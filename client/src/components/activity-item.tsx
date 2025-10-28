import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";

interface ActivityItemProps {
  workflowName: string;
  status: "success" | "failed" | "running";
  timestamp: string;
  duration?: string;
}

export function ActivityItem({ workflowName, status, timestamp, duration }: ActivityItemProps) {
  const statusConfig = {
    success: { label: "Success", variant: "default" as const },
    failed: { label: "Failed", variant: "destructive" as const },
    running: { label: "Running", variant: "secondary" as const },
  };

  const config = statusConfig[status];

  return (
    <div
      className="flex items-center justify-between py-3 px-4 hover-elevate rounded-md"
      data-testid="item-activity"
    >
      <div className="flex-1 min-w-0 space-y-1">
        <p className="text-sm font-medium truncate" data-testid="text-workflow-name">
          {workflowName}
        </p>
        <div className="flex items-center gap-2">
          <Badge variant={config.variant} className="text-xs">
            {config.label}
          </Badge>
          <span className="text-xs text-muted-foreground">{timestamp}</span>
          {duration && (
            <span className="text-xs text-muted-foreground">• {duration}</span>
          )}
        </div>
      </div>
      <Button variant="ghost" size="icon" data-testid="button-view-details">
        <ExternalLink className="h-4 w-4" />
      </Button>
    </div>
  );
}

import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play, MoreVertical, Copy, Trash2, Calendar } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface WorkflowCardProps {
  id: string;
  name: string;
  status: "active" | "inactive" | "error";
  lastRun?: string;
  runs: number;
  successRate: number;
  onRun?: () => void;
  onEdit?: () => void;
}

export function WorkflowCard({
  id,
  name,
  status,
  lastRun,
  runs,
  successRate,
  onRun,
  onEdit,
}: WorkflowCardProps) {
  const statusColors = {
    active: "bg-status-success",
    inactive: "bg-muted",
    error: "bg-status-error",
  };

  return (
    <Card className="hover-elevate" data-testid={`card-workflow-${id}`}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className={`h-2 w-2 rounded-full ${statusColors[status]}`} />
          <h3
            className="font-semibold truncate cursor-pointer"
            onClick={onEdit}
            data-testid="text-workflow-name"
          >
            {name}
          </h3>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" data-testid="button-workflow-menu">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onEdit} data-testid="button-edit-workflow">
              Edit Workflow
            </DropdownMenuItem>
            <DropdownMenuItem data-testid="button-duplicate-workflow">
              <Copy className="mr-2 h-4 w-4" />
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuItem data-testid="button-schedule-workflow">
              <Calendar className="mr-2 h-4 w-4" />
              Schedule
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive" data-testid="button-delete-workflow">
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Total Runs:</span>
          <span className="font-mono font-medium">{runs.toLocaleString()}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Success Rate:</span>
          <Badge variant="secondary" className="font-mono">
            {successRate}%
          </Badge>
        </div>
        {lastRun && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Last Run:</span>
            <span className="text-xs">{lastRun}</span>
          </div>
        )}
      </CardContent>
      <CardFooter className="pt-3">
        <Button
          onClick={onRun}
          className="w-full gap-2"
          data-testid="button-run-workflow"
        >
          <Play className="h-4 w-4" />
          Run Workflow
        </Button>
      </CardFooter>
    </Card>
  );
}

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, Download, ChevronDown, ChevronRight } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Logs() {
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());

  //todo: remove mock functionality
  const logs = [
    {
      id: 1,
      workflow: "LinkedIn Daily Post",
      status: "success",
      timestamp: "2024-01-15 14:32:15",
      duration: "1.2s",
      details: "Successfully posted to LinkedIn. Reached 1,234 impressions.",
    },
    {
      id: 2,
      workflow: "Twitter Thread Generator",
      status: "success",
      timestamp: "2024-01-15 14:28:43",
      duration: "2.1s",
      details: "Generated and posted 5-tweet thread. 89 likes, 23 retweets.",
    },
    {
      id: 3,
      workflow: "Instagram Stories",
      status: "failed",
      timestamp: "2024-01-15 14:15:22",
      duration: "0.8s",
      details: "Error: Authentication token expired. Please reconnect Instagram account.",
    },
    {
      id: 4,
      workflow: "Facebook Page Update",
      status: "success",
      timestamp: "2024-01-15 13:45:11",
      duration: "1.5s",
      details: "Page post published successfully. 456 reactions.",
    },
  ];

  const toggleRow = (id: number) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedRows(newExpanded);
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      success: "default" as const,
      failed: "destructive" as const,
      running: "secondary" as const,
    };
    return <Badge variant={variants[status as keyof typeof variants] || "secondary"}>{status}</Badge>;
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-semibold">Execution Logs</h1>
        <p className="text-sm text-muted-foreground mt-1">
          View detailed logs of all workflow executions
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search logs..."
            className="pl-9"
            data-testid="input-search-logs"
          />
        </div>
        <Select defaultValue="all">
          <SelectTrigger className="w-40" data-testid="select-filter-logs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="success">Success</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
            <SelectItem value="running">Running</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" className="gap-2" data-testid="button-export-logs">
          <Download className="h-4 w-4" />
          Export
        </Button>
      </div>

      <Card>
        <div className="divide-y">
          {logs.map((log) => (
            <div key={log.id} className="hover-elevate">
              <div
                className="flex items-center gap-4 p-4 cursor-pointer"
                onClick={() => toggleRow(log.id)}
                data-testid={`row-log-${log.id}`}
              >
                <Button variant="ghost" size="icon" className="h-6 w-6">
                  {expandedRows.has(log.id) ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                </Button>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{log.workflow}</p>
                  <p className="text-xs text-muted-foreground font-mono">
                    {log.timestamp}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {getStatusBadge(log.status)}
                  <span className="text-sm text-muted-foreground font-mono">
                    {log.duration}
                  </span>
                </div>
              </div>
              {expandedRows.has(log.id) && (
                <div className="px-4 pb-4 pl-16">
                  <div className="bg-muted rounded-md p-3">
                    <p className="text-sm font-mono">{log.details}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

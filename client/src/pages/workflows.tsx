import { useState } from "react";
import { WorkflowCard } from "@/components/workflow-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, LayoutGrid, List } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link } from "wouter";

export default function Workflows() {
  const [view, setView] = useState<"grid" | "list">("grid");
  const [search, setSearch] = useState("");

  //todo: remove mock functionality
  const mockWorkflows = [
    {
      id: "1",
      name: "LinkedIn Daily Post",
      status: "active" as const,
      lastRun: "2 hours ago",
      runs: 145,
      successRate: 98,
    },
    {
      id: "2",
      name: "Twitter Thread Generator",
      status: "active" as const,
      lastRun: "5 hours ago",
      runs: 89,
      successRate: 95,
    },
    {
      id: "3",
      name: "Instagram Stories",
      status: "error" as const,
      lastRun: "1 day ago",
      runs: 67,
      successRate: 87,
    },
    {
      id: "4",
      name: "Facebook Page Update",
      status: "inactive" as const,
      lastRun: "3 days ago",
      runs: 234,
      successRate: 92,
    },
    {
      id: "5",
      name: "Multi-Platform Campaign",
      status: "active" as const,
      lastRun: "1 hour ago",
      runs: 456,
      successRate: 99,
    },
    {
      id: "6",
      name: "AI Caption Generator",
      status: "active" as const,
      lastRun: "30 min ago",
      runs: 678,
      successRate: 97,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Workflows</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Create and manage your automation workflows
          </p>
        </div>
        <Link href="/workflows/editor">
          <Button className="gap-2" data-testid="button-create-workflow">
            <Plus className="h-4 w-4" />
            Create Workflow
          </Button>
        </Link>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search workflows..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="input-search-workflows"
          />
        </div>
        <Select defaultValue="all">
          <SelectTrigger className="w-40" data-testid="select-filter-status">
            <SelectValue placeholder="Filter" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Workflows</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
            <SelectItem value="error">Error</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex border rounded-md">
          <Button
            variant={view === "grid" ? "secondary" : "ghost"}
            size="icon"
            onClick={() => setView("grid")}
            data-testid="button-view-grid"
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
          <Button
            variant={view === "list" ? "secondary" : "ghost"}
            size="icon"
            onClick={() => setView("list")}
            data-testid="button-view-list"
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className={view === "grid" ? "grid gap-4 md:grid-cols-2 lg:grid-cols-3" : "space-y-4"}>
        {mockWorkflows.map((workflow) => (
          <WorkflowCard
            key={workflow.id}
            {...workflow}
            onRun={() => console.log("Running workflow:", workflow.id)}
            onEdit={() => console.log("Editing workflow:", workflow.id)}
          />
        ))}
      </div>
    </div>
  );
}

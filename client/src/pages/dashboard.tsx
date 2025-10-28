import { StatCard } from "@/components/stat-card";
import { WorkflowCard } from "@/components/workflow-card";
import { ActivityItem } from "@/components/activity-item";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Workflow, TrendingUp, Zap, Clock, Plus } from "lucide-react";
import { Link } from "wouter";

export default function Dashboard() {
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
  ];

  const mockActivity = [
    { workflowName: "LinkedIn Daily Post", status: "success" as const, timestamp: "2 min ago", duration: "1.2s" },
    { workflowName: "Twitter Thread Generator", status: "running" as const, timestamp: "5 min ago" },
    { workflowName: "Facebook Page Update", status: "success" as const, timestamp: "15 min ago", duration: "2.1s" },
    { workflowName: "Instagram Stories", status: "failed" as const, timestamp: "1 hour ago" },
    { workflowName: "LinkedIn Daily Post", status: "success" as const, timestamp: "2 hours ago", duration: "1.5s" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Welcome back! Here's what's happening with your workflows.
          </p>
        </div>
        <Link href="/workflows/new">
          <Button className="gap-2" data-testid="button-create-workflow">
            <Plus className="h-4 w-4" />
            New Workflow
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Workflows"
          value={12}
          icon={Workflow}
          trend={{ value: "2", positive: true }}
          description="from last month"
        />
        <StatCard
          title="Executions Today"
          value={247}
          icon={Zap}
          trend={{ value: "12%", positive: true }}
          description="vs yesterday"
        />
        <StatCard
          title="Success Rate"
          value="96.5%"
          icon={TrendingUp}
          trend={{ value: "2.1%", positive: true }}
          description="this week"
        />
        <StatCard
          title="Avg. Duration"
          value="1.8s"
          icon={Clock}
          trend={{ value: "0.3s", positive: false }}
          description="response time"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Active Workflows</h2>
            <Link href="/workflows">
              <Button variant="ghost" size="sm" data-testid="link-view-all-workflows">
                View All
              </Button>
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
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

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Recent Activity</h2>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Latest Executions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              {mockActivity.map((activity, index) => (
                <ActivityItem key={index} {...activity} />
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

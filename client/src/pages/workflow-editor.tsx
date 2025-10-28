import { useState, useCallback } from "react";
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  BackgroundVariant,
  type Connection,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Play, Save, Settings, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const initialNodes = [
  {
    id: "1",
    type: "default",
    position: { x: 250, y: 100 },
    data: { label: "Trigger: Daily Schedule" },
  },
  {
    id: "2",
    type: "default",
    position: { x: 250, y: 200 },
    data: { label: "AI: Generate Caption" },
  },
  {
    id: "3",
    type: "default",
    position: { x: 250, y: 300 },
    data: { label: "Post: LinkedIn" },
  },
];

const initialEdges = [
  { id: "e1-2", source: "1", target: "2" },
  { id: "e2-3", source: "2", target: "3" },
];

export default function WorkflowEditor() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [workflowName, setWorkflowName] = useState("New Workflow");
  const [showInspector, setShowInspector] = useState(false);
  const [selectedNode, setSelectedNode] = useState<any>(null);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const onNodeClick = useCallback((_event: any, node: any) => {
    setSelectedNode(node);
    setShowInspector(true);
  }, []);

  const handleSave = () => {
    console.log("Saving workflow:", { name: workflowName, nodes, edges });
  };

  const handleRun = () => {
    console.log("Running workflow:", workflowName);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)]">
      <div className="flex items-center justify-between h-14 px-6 border-b bg-background">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <Input
            value={workflowName}
            onChange={(e) => setWorkflowName(e.target.value)}
            className="max-w-xs font-medium"
            data-testid="input-workflow-name"
          />
          <Badge variant="secondary" className="text-xs">Draft</Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleSave} data-testid="button-save">
            <Save className="h-4 w-4 mr-2" />
            Save
          </Button>
          <Button onClick={handleRun} data-testid="button-run">
            <Play className="h-4 w-4 mr-2" />
            Run
          </Button>
        </div>
      </div>

      <div className="flex-1 relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          fitView
        >
          <Controls />
          <MiniMap />
          <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
        </ReactFlow>

        {showInspector && selectedNode && (
          <Card className="absolute right-4 top-4 w-96 max-h-[calc(100%-2rem)] overflow-auto">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
              <CardTitle className="text-base">Node Inspector</CardTitle>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowInspector(false)}
                data-testid="button-close-inspector"
              >
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="config">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="config">Config</TabsTrigger>
                  <TabsTrigger value="test">Test</TabsTrigger>
                  <TabsTrigger value="info">Info</TabsTrigger>
                </TabsList>
                <TabsContent value="config" className="space-y-4">
                  <div className="space-y-2">
                    <Label>Node Name</Label>
                    <Input
                      defaultValue={selectedNode.data.label}
                      data-testid="input-node-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea
                      placeholder="Describe what this node does..."
                      data-testid="input-node-description"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Configuration</Label>
                    <Textarea
                      placeholder="Add JSON configuration..."
                      className="font-mono text-xs"
                      data-testid="input-node-config"
                    />
                  </div>
                </TabsContent>
                <TabsContent value="test" className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Test this node with sample data
                  </p>
                  <Button className="w-full" data-testid="button-test-node">
                    <Play className="h-4 w-4 mr-2" />
                    Test Node
                  </Button>
                </TabsContent>
                <TabsContent value="info" className="space-y-2">
                  <div className="text-sm space-y-1">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">ID:</span>
                      <span className="font-mono">{selectedNode.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Type:</span>
                      <span>{selectedNode.type}</span>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

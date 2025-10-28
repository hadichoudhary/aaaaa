import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { AppSidebar } from "@/components/app-sidebar";
import { CreditBadge } from "@/components/credit-badge";
import { UserMenu } from "@/components/user-menu";

import Dashboard from "@/pages/dashboard";
import Workflows from "@/pages/workflows";
import WorkflowEditor from "@/pages/workflow-editor";
import Scheduler from "@/pages/scheduler";
import Connectors from "@/pages/connectors";
import Billing from "@/pages/billing";
import Logs from "@/pages/logs";
import Settings from "@/pages/settings";
import Login from "@/pages/login";
import Signup from "@/pages/signup";
import NotFound from "@/pages/not-found";

function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1">
          <header className="flex items-center justify-between h-16 px-6 border-b bg-background sticky top-0 z-50">
            <div className="flex items-center gap-3">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
            </div>
            <div className="flex items-center gap-2">
              <CreditBadge />
              <ThemeToggle />
              <UserMenu />
            </div>
          </header>
          <main className="flex-1 overflow-auto p-6">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/signup" component={Signup} />
      <Route path="/">
        <AuthenticatedLayout>
          <Dashboard />
        </AuthenticatedLayout>
      </Route>
      <Route path="/workflows">
        <AuthenticatedLayout>
          <Workflows />
        </AuthenticatedLayout>
      </Route>
      <Route path="/workflows/editor">
        <AuthenticatedLayout>
          <WorkflowEditor />
        </AuthenticatedLayout>
      </Route>
      <Route path="/scheduler">
        <AuthenticatedLayout>
          <Scheduler />
        </AuthenticatedLayout>
      </Route>
      <Route path="/connectors">
        <AuthenticatedLayout>
          <Connectors />
        </AuthenticatedLayout>
      </Route>
      <Route path="/billing">
        <AuthenticatedLayout>
          <Billing />
        </AuthenticatedLayout>
      </Route>
      <Route path="/logs">
        <AuthenticatedLayout>
          <Logs />
        </AuthenticatedLayout>
      </Route>
      <Route path="/settings">
        <AuthenticatedLayout>
          <Settings />
        </AuthenticatedLayout>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;

import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ChatSidebarProvider } from "@/contexts/chat-sidebar";
import NotFound from "@/pages/not-found";
import { Layout } from "@/components/layout";
import { ChatPage } from "@/pages/chat";
import { StudentsPage } from "@/pages/students";
import { StudentDetailPage } from "@/pages/student-detail";
import { InsightsPage } from "@/pages/insights";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={ChatPage} />
        <Route path="/students" component={StudentsPage} />
        <Route path="/students/:id" component={StudentDetailPage} />
        <Route path="/insights" component={InsightsPage} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ChatSidebarProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </ChatSidebarProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

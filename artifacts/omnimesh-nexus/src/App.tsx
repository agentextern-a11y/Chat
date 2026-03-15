import { Switch, Route, Router as WouterRouter } from "wouter"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { Toaster } from "@/components/ui/toaster"
import { TooltipProvider } from "@/components/ui/tooltip"

import { AppLayout } from "@/components/layout/AppLayout"
import Dashboard from "@/pages/Dashboard"
import Nodes from "@/pages/Nodes"
import Bridges from "@/pages/Bridges"
import AIRouter from "@/pages/AIRouter"
import FederatedLearning from "@/pages/FederatedLearning"
import MessageLog from "@/pages/MessageLog"
import NotFound from "@/pages/not-found"

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 5000,
      retry: 1
    }
  }
})

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/nodes" component={Nodes} />
        <Route path="/bridges" component={Bridges} />
        <Route path="/ai-router" component={AIRouter} />
        <Route path="/federated" component={FederatedLearning} />
        <Route path="/messages" component={MessageLog} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  )
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  )
}

export default App;

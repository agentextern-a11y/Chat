import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@workspace/replit-auth-web";
import { AppLayout } from "@/components/layout/AppLayout";
import Dashboard from "@/pages/Dashboard";
import Nodes from "@/pages/Nodes";
import Bridges from "@/pages/Bridges";
import AIRouter from "@/pages/AIRouter";
import FederatedLearning from "@/pages/FederatedLearning";
import MessageLog from "@/pages/MessageLog";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 4000, retry: 1 },
  },
});

function AuthGate({ children }: { children: React.ReactNode }) {
  const { isLoading, isAuthenticated, login } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center"
        style={{ background: "linear-gradient(135deg, #EAFBFF 0%, #89F7FE 30%, #5AC8FA 60%, #7B61FF 100%)" }}>
        <div className="text-center space-y-6">
          <div className="relative w-16 h-16 mx-auto">
            <div className="absolute inset-0 rounded-full border border-cyan-300/40 animate-ping" />
            <div className="absolute inset-1 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin" />
            <div className="absolute inset-3 rounded-full border border-cyan-300/40 animate-spin"
              style={{ animationDirection: "reverse", animationDuration: "1.5s" }} />
          </div>
          <div className="space-y-1">
            <p className="font-bold tracking-[0.2em] text-white/90"
              style={{ fontFamily: "Space Grotesk, sans-serif", textShadow: "0 0 20px rgba(0,245,255,0.5)" }}>
              AUTHENTICATING
            </p>
            <p className="text-white/50 text-xs font-mono">Establishing secure session...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Landing onLogin={login} />;
  }

  return <>{children}</>;
}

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
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthGate>
            <Router />
          </AuthGate>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

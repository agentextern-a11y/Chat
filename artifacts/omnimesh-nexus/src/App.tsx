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
import { Wifi } from "lucide-react";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 4000,
      retry: 1,
    },
  },
});

function LoginScreen() {
  const { login } = useAuth();
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background relative overflow-hidden">
      <div className="absolute inset-0 z-0 opacity-20" style={{
        backgroundImage: `url(${import.meta.env.BASE_URL}images/cyber-grid-bg.png)`,
        backgroundSize: 'cover',
      }} />
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full opacity-10" style={{ background: 'radial-gradient(circle, hsl(190 100% 50%), transparent)' }} />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full opacity-10" style={{ background: 'radial-gradient(circle, hsl(280 100% 65%), transparent)' }} />
      </div>
      <div className="relative z-10 cyber-panel p-12 max-w-md w-full mx-4 text-center space-y-8">
        <div className="flex justify-center">
          <div className="w-16 h-16 rounded-xl bg-primary/20 border border-primary flex items-center justify-center shadow-[0_0_30px_rgba(0,243,255,0.3)]">
            <Wifi className="w-9 h-9 text-primary" />
          </div>
        </div>
        <div>
          <h1 className="text-4xl font-display font-bold text-primary glow-text tracking-wider mb-2">OMNIMESH</h1>
          <p className="text-lg font-display text-foreground tracking-widest">NEXUS CONTROL</p>
          <p className="text-sm text-muted-foreground mt-3">Intelligent Mesh Network Operations Platform</p>
        </div>
        <div className="space-y-3">
          <div className="text-xs font-display text-muted-foreground tracking-widest uppercase">Authentication Required</div>
          <button
            onClick={login}
            className="w-full py-3 px-6 bg-primary text-primary-foreground font-display font-bold tracking-wider rounded-md hover:shadow-[0_0_20px_rgba(0,243,255,0.4)] transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
          >
            INITIATE SECURE LOGIN
          </button>
        </div>
        <div className="text-[10px] text-muted-foreground/50 font-mono">
          ENCRYPTED · ZERO-TRUST · OIDC PKCE
        </div>
      </div>
    </div>
  );
}

function AuthGate({ children }: { children: React.ReactNode }) {
  const { isLoading, isAuthenticated } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="w-10 h-10 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto" />
          <p className="text-primary font-display tracking-widest text-sm animate-pulse">AUTHENTICATING...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginScreen />;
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

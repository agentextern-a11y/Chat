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
import { motion } from "framer-motion";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 4000, retry: 1 },
  },
});

function VortexLogoV({ size = 48, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <defs>
        <linearGradient id="vgrad" x1="10" y1="15" x2="90" y2="90" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="40%" stopColor="#00d4ff" stopOpacity="1" />
          <stop offset="100%" stopColor="#0088cc" stopOpacity="1" />
        </linearGradient>
        <filter id="vglow">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <polygon points="10,18 50,82 90,18 78,18 50,62 22,18" fill="url(#vgrad)" filter="url(#vglow)" />
      <polygon points="50,28 65,18 78,18 50,62 22,18 35,18" fill="white" fillOpacity="0.12" />
    </svg>
  );
}

function LoginScreen() {
  const { login } = useAuth();
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background relative overflow-hidden circuit-bg">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] opacity-[0.07]" style={{ background: 'radial-gradient(ellipse, hsl(196 100% 55%), transparent 70%)' }} />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] opacity-[0.05]" style={{ background: 'radial-gradient(ellipse, hsl(260 100% 68%), transparent 70%)' }} />
        {[...Array(8)].map((_, i) => (
          <div key={i} className="absolute opacity-[0.03]" style={{
            left: `${10 + i * 12}%`,
            top: `${15 + (i % 3) * 25}%`,
            width: '1px',
            height: `${60 + i * 20}px`,
            background: 'linear-gradient(180deg, transparent, hsl(196 100% 55%), transparent)',
          }} />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-md mx-4"
      >
        <div className="vortex-panel p-10 text-center space-y-8">
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <div className="absolute inset-0 rounded-full opacity-30 animate-pulse" style={{ background: 'radial-gradient(circle, hsl(196 100% 55%), transparent 70%)', transform: 'scale(1.5)' }} />
              <div className="w-24 h-24 rounded-2xl overflow-hidden border border-primary/40 shadow-[0_0_40px_hsl(196_100%_55%/0.4)] relative">
                <img src={`${import.meta.env.BASE_URL}vortex-icon.png`} alt="VORTEX" className="w-full h-full object-cover" />
              </div>
            </div>
            <div>
              <h1 className="text-5xl font-display font-black text-primary glow-text tracking-[0.15em]">VORTEX</h1>
              <div className="text-xs font-display text-muted-foreground tracking-[0.3em] mt-1">MESH COMMAND PLATFORM</div>
            </div>
          </div>

          <div className="space-y-1">
            <div className="h-px w-full bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
            <div className="py-3 text-xs font-display text-muted-foreground tracking-[0.2em] uppercase">Secure Authentication Required</div>
            <div className="h-px w-full bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
          </div>

          <button
            onClick={login}
            className="relative w-full py-3.5 px-6 font-display font-bold tracking-[0.15em] text-sm rounded-md overflow-hidden transition-all duration-300 group"
            style={{
              background: 'linear-gradient(135deg, hsl(196 100% 45%), hsl(196 100% 35%))',
              boxShadow: '0 0 20px hsl(196 100% 55% / 0.3), inset 0 1px 0 hsl(196 100% 80% / 0.2)',
              color: 'hsl(220 50% 3%)',
            }}
          >
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ background: 'linear-gradient(135deg, hsl(196 100% 55%), hsl(196 100% 45%))' }} />
            <span className="relative z-10">INITIATE SECURE ACCESS</span>
          </button>

          <div className="flex items-center justify-center gap-6 text-[9px] font-mono text-muted-foreground/40 tracking-widest">
            <span>E2E-ENCRYPTED</span>
            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
            <span>ZERO-TRUST</span>
            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
            <span>OIDC·PKCE</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function AuthGate({ children }: { children: React.ReactNode }) {
  const { isLoading, isAuthenticated } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-background circuit-bg">
        <div className="text-center space-y-6">
          <div className="relative w-16 h-16 mx-auto">
            <div className="absolute inset-0 rounded-full border border-primary/20 animate-ping" />
            <div className="absolute inset-1 rounded-full border-2 border-primary border-t-transparent animate-spin" />
            <div className="absolute inset-3 rounded-full border border-primary/40 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
          </div>
          <div className="space-y-1">
            <p className="text-primary font-display tracking-[0.25em] text-sm">AUTHENTICATING</p>
            <p className="text-muted-foreground/50 font-mono text-xs">Establishing secure session...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return <LoginScreen />;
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

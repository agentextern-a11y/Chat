import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useChatAuth } from "@/hooks/useChatAuth";
import Login from "@/pages/Login";
import Chat from "@/pages/Chat";

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 4000, retry: 1 } },
});

function AppCore() {
  const { user, token, loading, login, register, logout, deepFreeze } = useChatAuth();

  if (loading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center" style={{ background: "#08080C" }}>
        <div className="text-center space-y-5">
          <div className="relative w-14 h-14 mx-auto">
            <div className="absolute inset-0 rounded-full border border-yellow-600/20 animate-ping" />
            <div className="absolute inset-1 rounded-full border-2 border-t-transparent animate-spin"
              style={{ borderColor: "rgba(201,162,39,0.6)", borderTopColor: "transparent" }} />
            <div className="absolute inset-3 rounded-full border animate-spin"
              style={{ borderColor: "rgba(201,162,39,0.2)", animationDirection: "reverse", animationDuration: "1.5s" }} />
          </div>
          <p className="text-[10px] tracking-[0.4em] uppercase"
            style={{ fontFamily: "Share Tech Mono, monospace", color: "rgba(201,162,39,0.45)" }}>
            Initializing nexus...
          </p>
        </div>
      </div>
    );
  }

  if (!user || !token) {
    return <Login onLogin={login} onRegister={register} />;
  }

  return <Chat user={user} token={token} onLogout={logout} onDeepFreeze={deepFreeze} />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppCore />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useChatAuth } from "@/hooks/useChatAuth";
import Login from "@/pages/Login";
import Chat from "@/pages/Chat";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 4000, retry: 1 },
  },
});

function AppCore() {
  const { user, token, loading, login, register, logout, deepFreeze } = useChatAuth();

  if (loading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center"
        style={{ background: "#05070E" }}>
        <div className="text-center space-y-4">
          <div className="relative w-12 h-12 mx-auto">
            <div className="absolute inset-0 rounded-full border border-violet-500/20 animate-ping" />
            <div className="absolute inset-1 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
          </div>
          <p className="text-[10px] tracking-[0.3em] uppercase"
            style={{ fontFamily: "Courier New, monospace", color: "rgba(120,80,255,0.5)" }}>
            Initializing...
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

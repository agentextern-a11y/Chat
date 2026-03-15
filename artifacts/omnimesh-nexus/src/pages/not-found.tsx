import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-[80vh] w-full flex items-center justify-center bg-background/50">
      <Card className="w-full max-w-md border-destructive/50">
        <CardContent className="pt-6 text-center space-y-4">
          <AlertCircle className="h-16 w-16 text-destructive mx-auto animate-pulse" />
          <h1 className="text-3xl font-display font-bold text-foreground">404 - DEAD LINK</h1>
          <p className="text-sm text-muted-foreground font-mono">
            ERR: Route not found in the current mesh topology.
          </p>
          <div className="pt-6">
            <Link href="/">
              <Button variant="default" className="w-full">
                Re-establish Connection to Core
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

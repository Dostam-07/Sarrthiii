import { Link, useLocation } from "wouter";
import { PlusCircle, MessageSquare, LayoutDashboard, Users, LogOut } from "lucide-react";
import { useListOpenaiConversations } from "@workspace/api-client-react";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const { data: conversations, isLoading } = useListOpenaiConversations();

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      {/* Sidebar */}
      <div className="w-72 border-r bg-sidebar flex flex-col justify-between flex-shrink-0">
        <div className="p-6 pb-2">
          <div className="flex items-center gap-3 mb-8">
            <div className="text-primary">
              <Logo className="w-8 h-8" />
            </div>
            <div>
              <h1 className="font-bold text-xl tracking-tight leading-none text-sidebar-foreground">SAARTHI</h1>
              <p className="text-[10px] text-muted-foreground uppercase font-semibold tracking-wider">Education Intelligence</p>
            </div>
          </div>

          <Button 
            className="w-full justify-start gap-2 bg-primary hover:bg-primary/90 text-primary-foreground mb-8 rounded-full shadow-sm font-medium"
            onClick={() => setLocation("/chat")}
            data-testid="button-new-conversation"
          >
            <PlusCircle className="w-4 h-4" />
            New Conversation
          </Button>

          <div className="space-y-1 mb-8">
            <Link href="/dashboard" className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${location === "/dashboard" ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground hover:bg-sidebar-accent/50"}`}>
              <LayoutDashboard className="w-4 h-4" />
              My Journey
            </Link>
            <Link href="/students" className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${location.startsWith("/student") ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground hover:bg-sidebar-accent/50"}`}>
              <Users className="w-4 h-4" />
              Student Roster
            </Link>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6">
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Recents</h2>
          <div className="space-y-1">
            {isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
              </div>
            ) : conversations && conversations.length > 0 ? (
              conversations.map((conv) => (
                <Link 
                  key={conv.id} 
                  href={`/chat/${conv.id}`}
                  className={`flex items-center gap-2 px-2 py-2 rounded-md text-sm transition-colors ${location === `/chat/${conv.id}` ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" : "text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"}`}
                  data-testid={`link-conversation-${conv.id}`}
                >
                  <MessageSquare className="w-4 h-4 opacity-50 shrink-0" />
                  <span className="truncate">{conv.title || "New Conversation"}</span>
                </Link>
              ))
            ) : (
              <p className="text-sm text-muted-foreground px-2">No recent conversations</p>
            )}
          </div>
        </div>

        <div className="p-4 mt-auto border-t">
          <div className="flex items-center gap-3 px-2 py-2">
            <Avatar className="w-9 h-9 border bg-primary/10">
              <AvatarFallback className="bg-primary/10 text-primary font-medium">R</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">Rajesh</p>
              <p className="text-xs text-muted-foreground truncate">Teacher</p>
            </div>
            <Button variant="ghost" size="icon" className="shrink-0 text-muted-foreground hover:text-foreground">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-background">
        {children}
      </main>
    </div>
  );
}

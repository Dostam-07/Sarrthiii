import { Link, useLocation } from "wouter";
import { PlusCircle, MessageSquare, LogOut, MessageCircle, Trophy, BookOpen, BarChart3 } from "lucide-react";
import { useListOpenaiConversations, useGetInsightsSummary } from "@workspace/api-client-react";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const { data: conversations, isLoading: convLoading } = useListOpenaiConversations();
  const { data: insights, isLoading: insightsLoading } = useGetInsightsSummary();
  const isLoading = convLoading || insightsLoading;

  const discussionsCount = conversations?.length || 0;
  const storiesCount = insights?.totalStories || 0;
  const plansCount = Math.floor(discussionsCount * 0.4);
  const progressValue = Math.min(100, Math.round((discussionsCount / 5) * 100));

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      {/* Sidebar */}
      <div className="w-[260px] border-r bg-sidebar flex flex-col justify-between flex-shrink-0">
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-5 pb-3">
            <div className="flex items-center gap-3 mb-1">
              <div className="text-primary">
                <Logo className="w-7 h-7" />
              </div>
              <div>
                <h1 className="font-bold text-lg tracking-tight leading-none text-sidebar-foreground">SAARTHI</h1>
                <p className="text-[10px] text-muted-foreground font-semibold tracking-wider">Education Intelligence Companion</p>
              </div>
            </div>
          </div>

          {/* New Conversation Button */}
          <div className="px-5 pb-4">
            <Button
              className="w-full justify-start gap-2 bg-[#6B46C1] hover:bg-[#5a3aa8] text-white rounded-full shadow-sm font-medium h-10"
              onClick={() => setLocation("/")}
              data-testid="button-new-conversation"
            >
              <PlusCircle className="w-4 h-4" />
              New Conversation
            </Button>
          </div>

          {/* MY JOURNEY Stats */}
          <div className="px-5 pb-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">My Journey</h2>
              <Link href="/dashboard" className="text-muted-foreground hover:text-foreground transition-colors">
                <BarChart3 className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="space-y-2.5">
              {isLoading ? (
                <>
                  <Skeleton className="h-5 w-full" />
                  <Skeleton className="h-5 w-full" />
                  <Skeleton className="h-5 w-full" />
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-sidebar-foreground/70">Discussions recorded</span>
                    <span className="font-bold text-[#E8554E]">{discussionsCount}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-sidebar-foreground/70">Stories told</span>
                    <span className="font-bold text-[#E8554E]">{storiesCount}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-sidebar-foreground/70">Mi plans created</span>
                    <span className="font-bold text-[#E8554E]">{plansCount}</span>
                  </div>
                  <div className="pt-1">
                    <div className="flex items-center justify-between text-sm mb-1.5">
                      <span className="text-sidebar-foreground/70">July progress</span>
                      <span className="font-bold text-[#6B46C1]">{progressValue}%</span>
                    </div>
                    <Progress value={progressValue} className="h-1.5" />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Divider */}
          <div className="border-t mx-5 mb-3" />

          {/* RECENTS */}
          <div className="flex-1 overflow-y-auto px-5">
            <h2 className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Recents</h2>
            <div className="space-y-0.5">
              {convLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-7 w-full" />
                  <Skeleton className="h-7 w-full" />
                  <Skeleton className="h-7 w-full" />
                </div>
              ) : conversations && conversations.length > 0 ? (
                conversations.map((conv) => (
                  <Link
                    key={conv.id}
                    href={`/chat/${conv.id}`}
                    className={`flex items-center gap-2 px-2 py-1.5 rounded-md text-sm transition-colors ${location === `/chat/${conv.id}` ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"}`}
                    data-testid={`link-conversation-${conv.id}`}
                  >
                    <MessageSquare className="w-3.5 h-3.5 opacity-50 shrink-0" />
                    <span className="truncate">{conv.title || "New Conversation"}</span>
                  </Link>
                ))
              ) : (
                <div className="text-sm text-muted-foreground px-2 py-1">No recent conversations</div>
              )}
            </div>
          </div>
        </div>

        {/* User Footer */}
        <div className="p-4 border-t">
          <div className="flex items-center gap-3 px-2 py-1.5">
            <Avatar className="w-8 h-8 border bg-primary/10">
              <AvatarFallback className="bg-primary/10 text-primary font-medium text-xs">A</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">Akash</div>
              <div className="text-xs text-muted-foreground truncate">Teacher</div>
            </div>
            <Button variant="ghost" size="sm" className="shrink-0 text-muted-foreground hover:text-foreground gap-1 text-xs h-7 px-2">
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[#F5F1EC]">
        {children}
      </main>
    </div>
  );
}

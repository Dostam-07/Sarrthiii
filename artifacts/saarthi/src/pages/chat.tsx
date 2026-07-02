import { useState, useRef, useEffect } from "react";
import { 
  useListOpenaiConversations, 
  useCreateOpenaiConversation,
  useGetOpenaiConversation,
  useDeleteOpenaiConversation,
  getGetOpenaiConversationQueryKey,
  getListOpenaiConversationsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useChatStream } from "@/hooks/use-chat";
import { Send, Plus, Trash2, MessageSquare, Menu, Loader2 } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

function ChatMessage({ role, content }: { role: string; content: string }) {
  const isUser = role === "user";
  
  return (
    <div className={`flex w-full mb-6 ${isUser ? "justify-end" : "justify-start"}`}>
      <div 
        className={`max-w-[85%] md:max-w-[75%] rounded-2xl p-4 ${
          isUser 
            ? "bg-primary text-primary-foreground rounded-tr-sm" 
            : "bg-muted text-foreground rounded-tl-sm"
        }`}
      >
        <div className="whitespace-pre-wrap font-sans leading-relaxed text-sm md:text-base">
          {content}
        </div>
      </div>
    </div>
  );
}

export function ChatPage() {
  const [activeConversationId, setActiveConversationId] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: conversations, isLoading: isConversationsLoading } = useListOpenaiConversations();
  
  const { 
    data: activeConversation, 
    isLoading: isActiveLoading,
    error: activeError
  } = useGetOpenaiConversation(activeConversationId as number, {
    query: { enabled: !!activeConversationId, queryKey: getGetOpenaiConversationQueryKey(activeConversationId as number) }
  });

  const createMutation = useCreateOpenaiConversation();
  const deleteMutation = useDeleteOpenaiConversation();

  const { sendMessage, isStreaming, streamedContent } = useChatStream(activeConversationId);

  // Auto-select latest conversation on load
  useEffect(() => {
    if (conversations && conversations.length > 0 && !activeConversationId) {
      setActiveConversationId(conversations[0].id);
    }
  }, [conversations, activeConversationId]);

  // Scroll to bottom when messages change or streaming updates
  useEffect(() => {
    if (scrollRef.current) {
      const scrollElement = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollElement) {
        scrollElement.scrollTop = scrollElement.scrollHeight;
      }
    }
  }, [activeConversation?.messages, streamedContent]);

  const handleNewChat = () => {
    createMutation.mutate({ data: { title: "New Conversation" } }, {
      onSuccess: (newConv) => {
        queryClient.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
        setActiveConversationId(newConv.id);
        setIsSidebarOpen(false);
      }
    });
  };

  const handleDelete = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    deleteMutation.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
        if (activeConversationId === id) {
          setActiveConversationId(null);
        }
        toast({ title: "Conversation deleted" });
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;

    let targetConvId = activeConversationId;
    
    // Create conversation on the fly if none exists
    if (!targetConvId) {
      try {
        const newConv = await createMutation.mutateAsync({ data: { title: input.substring(0, 30) + "..." } });
        targetConvId = newConv.id;
        setActiveConversationId(targetConvId);
        queryClient.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
      } catch (err) {
        toast({ title: "Failed to create conversation", variant: "destructive" });
        return;
      }
    }

    const messageContent = input.trim();
    setInput("");
    
    // Optimistically update the UI to show the user message immediately
    queryClient.setQueryData(getGetOpenaiConversationQueryKey(targetConvId), (oldData: any) => {
      if (!oldData) return oldData;
      return {
        ...oldData,
        messages: [
          ...(oldData.messages || []),
          { id: Date.now(), role: "user", content: messageContent, createdAt: new Date().toISOString() }
        ]
      };
    });

    await sendMessage(messageContent);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-sidebar">
      <div className="p-4">
        <Button 
          onClick={handleNewChat} 
          className="w-full justify-start gap-2 h-12 rounded-xl"
          disabled={createMutation.isPending}
        >
          {createMutation.isPending ? <Loader2 className="animate-spin w-4 h-4" /> : <Plus className="w-4 h-4" />}
          New Reflection
        </Button>
      </div>
      <Separator className="bg-sidebar-border" />
      <ScrollArea className="flex-1 px-3 py-4">
        <div className="space-y-2">
          {isConversationsLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full rounded-xl" />
            ))
          ) : conversations?.length === 0 ? (
            <div className="text-center p-4 text-sm text-muted-foreground">
              No conversations yet.
            </div>
          ) : (
            conversations?.map((conv) => (
              <div
                key={conv.id}
                onClick={() => {
                  setActiveConversationId(conv.id);
                  setIsSidebarOpen(false);
                }}
                className={`group flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all ${
                  activeConversationId === conv.id 
                    ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-sm" 
                    : "hover:bg-sidebar-accent/50 text-muted-foreground"
                }`}
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <MessageSquare className={`w-4 h-4 shrink-0 ${activeConversationId === conv.id ? "text-primary" : "opacity-50"}`} />
                  <div className="flex flex-col overflow-hidden">
                    <span className="text-sm font-medium truncate">{conv.title || "Untitled"}</span>
                    <span className="text-[10px] opacity-70">
                      {format(new Date(conv.createdAt), "MMM d, h:mm a")}
                    </span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive shrink-0"
                  onClick={(e) => handleDelete(e, conv.id)}
                  disabled={deleteMutation.isPending}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );

  return (
    <div className="flex h-full w-full bg-background relative overflow-hidden">
      {/* Desktop Sidebar */}
      <div className="hidden md:block w-72 h-full border-r border-sidebar-border shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-10">
        <SidebarContent />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full relative max-w-4xl mx-auto w-full">
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-4 border-b bg-background/80 backdrop-blur-sm sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-72 border-r-0">
                <SidebarContent />
              </SheetContent>
            </Sheet>
            <div>
              <h2 className="font-serif font-medium text-lg">
                {activeConversationId 
                  ? conversations?.find(c => c.id === activeConversationId)?.title || "Reflection" 
                  : "SAARTHI Companion"}
              </h2>
              {activeConversationId && (
                <p className="text-xs text-muted-foreground">Always here to listen</p>
              )}
            </div>
          </div>
        </header>

        {/* Messages */}
        <ScrollArea className="flex-1 p-4 md:p-6" ref={scrollRef}>
          <div className="flex flex-col max-w-3xl mx-auto w-full">
            {!activeConversationId && !isActiveLoading && (
              <div className="flex flex-col items-center justify-center py-20 text-center animate-in fade-in slide-in-from-bottom-8 duration-700">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-6 shadow-sm">
                  <MessageSquare className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-serif text-3xl font-medium mb-3 text-foreground">How was your day?</h3>
                <p className="text-muted-foreground max-w-md text-base leading-relaxed">
                  I'm SAARTHI, your teaching companion. You can vent about a tough class, celebrate a small win, or just talk through your thoughts.
                </p>
              </div>
            )}

            {isActiveLoading && activeConversationId && (
              <div className="flex flex-col gap-6 w-full animate-pulse">
                <div className="flex justify-end w-full"><Skeleton className="h-16 w-64 rounded-2xl rounded-tr-sm" /></div>
                <div className="flex justify-start w-full"><Skeleton className="h-24 w-80 rounded-2xl rounded-tl-sm" /></div>
              </div>
            )}

            {activeError && (
              <div className="p-4 bg-destructive/10 text-destructive rounded-xl text-center">
                Failed to load conversation. Please try selecting another one.
              </div>
            )}

            {activeConversation?.messages?.map((msg) => (
              <ChatMessage key={msg.id} role={msg.role} content={msg.content} />
            ))}

            {isStreaming && streamedContent && (
              <ChatMessage role="assistant" content={streamedContent} />
            )}
            
            {/* Invisible div for scrolling to bottom */}
            <div className="h-4" />
          </div>
        </ScrollArea>

        {/* Input Area */}
        <div className="p-4 bg-background/80 backdrop-blur-md border-t">
          <form 
            onSubmit={handleSubmit}
            className="relative max-w-3xl mx-auto flex items-end gap-2 bg-card rounded-2xl border shadow-sm p-1 focus-within:ring-1 focus-within:ring-primary focus-within:border-primary transition-all"
          >
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Reflect on your day..."
              className="min-h-[52px] max-h-[200px] resize-none border-0 focus-visible:ring-0 shadow-none px-4 py-3.5"
              rows={1}
            />
            <Button 
              type="submit" 
              size="icon" 
              disabled={!input.trim() || isStreaming}
              className="mb-1.5 mr-1.5 h-10 w-10 shrink-0 rounded-xl transition-transform active:scale-95"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
          <div className="text-center mt-2">
            <span className="text-[10px] text-muted-foreground">SAARTHI may make mistakes. Verify important information.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

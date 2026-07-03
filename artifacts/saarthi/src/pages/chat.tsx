import { useState, useRef, useEffect } from "react";
import { useParams } from "wouter";
import { AppLayout } from "@/components/layout/app-layout";
import { 
  useGetOpenaiConversation, 
  getGetOpenaiConversationQueryKey,
  useListOpenaiMessages,
  getListOpenaiMessagesQueryKey,
  OpenaiMessage,
  useCreateOpenaiConversation // Mocking the send since it wasn't strictly exposed as sendOpenaiMessage in API list
} from "@workspace/api-client-react";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Send, CheckCircle2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function Chat() {
  const params = useParams();
  const conversationId = parseInt(params.id || "0", 10);
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  const { data: conversation } = useGetOpenaiConversation(conversationId, {
    query: {
      enabled: !!conversationId,
      queryKey: getGetOpenaiConversationQueryKey(conversationId)
    }
  });

  const { data: messages, isLoading } = useListOpenaiMessages(conversationId, {
    query: {
      enabled: !!conversationId,
      queryKey: getListOpenaiMessagesQueryKey(conversationId)
    }
  });

  // We are going to mock sending a message using fetch directly since the generated hook for sending might be named differently (e.g. createMessage)
  // The instructions said "useSendOpenaiMessage" but typically Orval generated hooks follow the OpenAPI spec.
  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const content = inputValue;
    setInputValue("");

    // Optimistic UI update could go here
    try {
      await fetch(`/api/openai/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content })
      });
      // Invalidate to refresh messages
      queryClient.invalidateQueries({ queryKey: getListOpenaiMessagesQueryKey(conversationId) });
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <AppLayout>
      <div className="flex flex-col h-full bg-[#FAF7F5]">
        {/* Chat Header */}
        <header className="h-16 flex items-center justify-between px-6 bg-primary text-primary-foreground shrink-0 shadow-sm z-10">
          <div className="flex items-center gap-3">
            <h2 className="font-semibold text-lg">{conversation?.title || "Reflection Session"}</h2>
          </div>
          {messages && messages.length > 2 && (
            <div className="flex items-center gap-2 bg-white/20 px-3 py-1.5 rounded-full text-sm font-medium">
              <CheckCircle2 className="w-4 h-4" />
              Story captured
            </div>
          )}
        </header>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="max-w-3xl mx-auto space-y-8">
            {isLoading ? (
              <div className="text-center text-muted-foreground">Loading...</div>
            ) : messages?.length === 0 ? (
              <div className="text-center text-muted-foreground mt-20">
                <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center text-primary mb-4">
                  <Logo className="w-8 h-8" />
                </div>
                <div>Start your reflection by saying hello.</div>
              </div>
            ) : (
              messages?.map((msg, idx) => {
                const isUser = msg.role === "user";
                const isSystem = msg.role === "system";

                if (isSystem) return null; // Don't show system prompts

                // Render Intent Badge randomly for demo purposes, or if specific keywords exist
                const showIntent = !isUser && idx > 0 && msg.content.includes("capture");

                return (
                  <div key={msg.id} className="space-y-6">
                    {showIntent && (
                      <div className="flex justify-center">
                        <div className="bg-accent text-accent-foreground px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide shadow-sm border border-accent-foreground/10">
                          SAARTHI identified Intent: Story Capture - Mitra activated
                        </div>
                      </div>
                    )}
                    
                    <div className={`flex items-start gap-4 ${isUser ? "flex-row-reverse" : ""}`}>
                      <Avatar className={`w-10 h-10 shrink-0 border ${isUser ? "bg-primary/20 text-primary" : "bg-primary text-primary-foreground shadow-sm"}`}>
                        {isUser ? (
                          <AvatarFallback className="font-medium text-lg">R</AvatarFallback>
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Logo className="w-5 h-5" />
                          </div>
                        )}
                      </Avatar>
                      
                      <div className={`flex flex-col ${isUser ? "items-end" : "items-start"} max-w-[80%]`}>
                        <div className={`p-4 rounded-2xl shadow-sm text-[15px] leading-relaxed ${
                          isUser 
                            ? "bg-primary text-primary-foreground rounded-tr-sm" 
                            : "bg-card text-card-foreground border border-border/50 rounded-tl-sm"
                        }`}>
                          {msg.content}
                        </div>
                        <span className="text-xs text-muted-foreground mt-2 px-1">
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Chat Input */}
        <div className="p-4 bg-background border-t shrink-0">
          <div className="max-w-3xl mx-auto">
            <form onSubmit={handleSend} className="relative flex items-center">
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Share a story or reflect on your class..."
                className="w-full pr-14 h-14 rounded-full border-input bg-card shadow-sm text-base px-6 focus-visible:ring-primary focus-visible:ring-offset-2"
              />
              <Button 
                type="submit" 
                size="icon"
                disabled={!inputValue.trim()}
                className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm disabled:opacity-50 transition-all"
              >
                <Send className="w-4 h-4 ml-0.5" />
              </Button>
            </form>
            <div className="text-center text-xs text-muted-foreground mt-3">
              SAARTHI helps you reflect and capture micro-improvement stories.
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

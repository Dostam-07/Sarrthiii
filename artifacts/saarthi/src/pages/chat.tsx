import { useState, useRef, useEffect } from "react";
import {
  useGetOpenaiConversation,
  getGetOpenaiConversationQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useChatStream } from "@/hooks/use-chat";
import { useChatSidebar } from "@/contexts/chat-sidebar";
import { Send, Plus, Trash2, MessageSquare, Bot, User, Loader2 } from "lucide-react";
import { format } from "date-fns";

interface Message {
  id: number;
  role: string;
  content: string;
  createdAt: string;
}

interface ChatContext {
  context: string;
  subContext: string;
}

function ContextBar({ context }: { context: ChatContext }) {
  return (
    <div className="px-5 py-2.5 border-b bg-white/80 backdrop-blur-sm flex items-center gap-3 shrink-0">
      <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-muted text-xs font-medium text-muted-foreground border border-border">
        {context.context}
      </span>
      <span className="text-xs text-muted-foreground ml-auto hidden sm:inline">
        {context.subContext}
      </span>
    </div>
  );
}

function ChatMessage({ role, content, createdAt }: { role: string; content: string; createdAt?: string }) {
  const isUser = role === "user";

  return (
    <div className={`flex w-full mb-5 ${isUser ? "justify-end" : "justify-start"}`}>
      <div className={`flex gap-3 max-w-[80%] ${isUser ? "flex-row-reverse" : "flex-row"}`}>
        {/* Avatar */}
        <div
          className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          {isUser ? (
            <User size={16} className="text-primary" />
          ) : (
            <Bot size={16} className="text-primary" />
          )}
        </div>

        {/* Bubble */}
        <div
          className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
            isUser
              ? "bg-primary text-primary-foreground rounded-tr-sm"
              : "bg-white border border-border text-foreground rounded-tl-sm shadow-sm"
          }`}
        >
          <div className="whitespace-pre-wrap">{content}</div>
          {createdAt && !isUser && (
            <div className="mt-1.5 text-[11px] text-muted-foreground">
              {format(new Date(createdAt), "h:mm a")}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ConversationSidebar() {
  const {
    activeConversationId,
    setActiveConversationId,
    conversations,
    isLoading,
    handleNewChat,
    handleDelete,
    isCreating,
  } = useChatSidebar();

  return (
    <div className="w-72 min-w-[288px] border-r bg-white flex flex-col hidden lg:flex">
      <div className="p-3 border-b">
        <Button
          onClick={handleNewChat}
          className="w-full justify-start gap-2 h-10 rounded-lg text-sm font-medium"
          disabled={isCreating}
          aria-label="Start new chat"
        >
          {isCreating ? (
            <Loader2 className="animate-spin w-4 h-4" aria-hidden="true" />
          ) : (
            <Plus className="w-4 h-4" aria-hidden="true" />
          )}
          New Chat
        </Button>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-0.5">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-12 rounded-lg bg-muted animate-pulse" />
            ))
          ) : conversations?.length === 0 ? (
            <div className="text-center p-6 text-xs text-muted-foreground">
              No conversations yet
            </div>
          ) : (
            conversations?.map((conv) => (
              <div
                key={conv.id}
                onClick={() => setActiveConversationId(conv.id)}
                className={`group flex items-center gap-2 px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${
                  activeConversationId === conv.id
                    ? "bg-primary/10 border border-primary/20"
                    : "hover:bg-muted border border-transparent"
                }`}
                role="button"
                tabIndex={0}
                aria-label={`Open conversation: ${conv.title || "Untitled"}`}
                onKeyDown={(e) => e.key === "Enter" && setActiveConversationId(conv.id)}
              >
                <MessageSquare
                  size={14}
                  className={`shrink-0 ${
                    activeConversationId === conv.id ? "text-primary" : "text-muted-foreground"
                  }`}
                  aria-hidden="true"
                />
                <div className="flex-1 min-w-0">
                  <span className="text-sm font-medium truncate block">
                    {conv.title || "Untitled"}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {format(new Date(conv.createdAt), "MMM d, h:mm a")}
                  </span>
                </div>
                <button
                  className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive shrink-0 flex items-center justify-center rounded-md hover:bg-muted"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(conv.id);
                  }}
                  aria-label={`Delete conversation ${conv.title || "Untitled"}`}
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

export function ChatPage() {
  const {
    activeConversationId,
    setActiveConversationId,
    handleNewChat,
    isCreating,
  } = useChatSidebar();

  const [input, setInput] = useState("");
  const [chatContext, setChatContext] = useState<ChatContext>({
    context: "general_chat",
    subContext: "General conversation",
  });
  const scrollRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  const {
    data: activeConversation,
    isLoading: isActiveLoading,
    error: activeError,
  } = useGetOpenaiConversation(activeConversationId as number, {
    query: {
      enabled: !!activeConversationId,
      queryKey: getGetOpenaiConversationQueryKey(activeConversationId as number),
    },
  });

  const { sendMessage, isStreaming, streamedContent, streamContext } = useChatStream(
    activeConversationId,
    (ctx) => {
      if (ctx) setChatContext(ctx);
    }
  );

  useEffect(() => {
    if (streamContext) setChatContext(streamContext);
  }, [streamContext]);

  useEffect(() => {
    if (scrollRef.current) {
      const viewport = scrollRef.current.querySelector("[data-radix-scroll-area-viewport]");
      if (viewport) viewport.scrollTop = viewport.scrollHeight;
    }
  }, [activeConversation?.messages, streamedContent]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;

    let targetConvId = activeConversationId;

    if (!targetConvId) {
      const newConv = await new Promise<any>((resolve) => {
        // Create via context
        const event = new CustomEvent("create-conversation", {
          detail: { title: input.substring(0, 30) + "...", callback: resolve },
        });
        window.dispatchEvent(event);
      });
      if (!newConv) return;
      targetConvId = newConv.id;
      setActiveConversationId(targetConvId);
    }

    const messageContent = input.trim();
    setInput("");

    queryClient.setQueryData(
      getGetOpenaiConversationQueryKey(targetConvId),
      (oldData: any) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          messages: [
            ...(oldData.messages || []),
            {
              id: Date.now(),
              role: "user",
              content: messageContent,
              createdAt: new Date().toISOString(),
            },
          ],
        };
      }
    );

    await sendMessage(messageContent);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="flex h-full w-full bg-background relative overflow-hidden">
      {/* Conversation list sidebar */}
      <ConversationSidebar />

      {/* Main chat area */}
      <div className="flex-1 flex flex-col h-full relative min-w-0">
        {/* Context bar */}
        <ContextBar context={chatContext} />

        {/* Messages area */}
        <ScrollArea className="flex-1 px-5 py-5" ref={scrollRef}>
          <div className="max-w-3xl mx-auto">
            {/* Empty state */}
            {!activeConversationId && !isActiveLoading && (
              <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-center px-6">
                <div className="w-16 h-16 rounded-2xl bg-primary/5 border border-primary/10 flex items-center justify-center mb-5">
                  <MessageSquare size={28} className="text-primary/60" aria-hidden="true" />
                </div>
                <h2 className="text-xl font-semibold text-foreground mb-1.5">
                  Start a conversation
                </h2>
                <p className="text-sm text-muted-foreground max-w-sm mb-6">
                  Your AI teaching companion is ready to help you reflect, plan, and celebrate classroom wins.
                </p>
                <Button
                  onClick={handleNewChat}
                  className="h-10 px-5 rounded-xl gap-2 text-sm font-medium"
                  disabled={isCreating}
                  size="default"
                >
                  {isCreating ? (
                    <Loader2 className="animate-spin w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Plus size={16} aria-hidden="true" />
                  )}
                  New Chat
                </Button>
              </div>
            )}

            {/* Loading skeleton */}
            {isActiveLoading && activeConversationId && (
              <div className="flex flex-col gap-4 animate-pulse pt-4">
                <div className="flex justify-end">
                  <div className="h-12 w-48 bg-muted rounded-2xl rounded-tr-sm" />
                </div>
                <div className="flex justify-start">
                  <div className="h-20 w-64 bg-muted rounded-2xl rounded-tl-sm" />
                </div>
              </div>
            )}

            {/* Error */}
            {activeError && (
              <div className="p-4 bg-destructive/10 text-destructive rounded-xl text-center text-sm mt-4">
                Failed to load conversation.
              </div>
            )}

            {/* Welcome message */}
            {activeConversationId &&
              !isActiveLoading &&
              (activeConversation?.messages?.length || 0) === 0 &&
              !isStreaming && (
                <ChatMessage
                  role="assistant"
                  content="Namaste. How can I help you today?"
                  createdAt={new Date().toISOString()}
                />
              )}

            {/* Message history */}
            {activeConversation?.messages?.map((msg: Message) => (
              <ChatMessage
                key={msg.id}
                role={msg.role}
                content={msg.content}
                createdAt={msg.createdAt}
              />
            ))}

            {/* Streaming message */}
            {isStreaming && streamedContent && (
              <ChatMessage role="assistant" content={streamedContent} />
            )}

            <div className="h-4" />
          </div>
        </ScrollArea>

        {/* Input area */}
        <div className="p-4 bg-white border-t shrink-0">
          <form
            onSubmit={handleSubmit}
            className="relative max-w-3xl mx-auto flex items-end gap-2 bg-muted/50 rounded-xl border border-border p-2 focus-within:ring-2 focus-within:ring-ring focus-within:border-ring transition-all"
          >
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your message..."
              className="min-h-[44px] max-h-[160px] resize-none border-0 focus-visible:ring-0 shadow-none px-3 py-2.5 text-sm bg-transparent"
              rows={1}
              aria-label="Message input"
            />
            <Button
              type="submit"
              size="sm"
              disabled={!input.trim() || isStreaming}
              className="h-9 px-4 shrink-0 rounded-lg gap-1.5 text-sm font-medium"
              aria-label="Send message"
            >
              <Send size={16} aria-hidden="true" />
              Send
            </Button>
          </form>
          <div className="text-center mt-2">
            <span className="text-[10px] text-muted-foreground">
              SAARTHI may make mistakes. Verify important information.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

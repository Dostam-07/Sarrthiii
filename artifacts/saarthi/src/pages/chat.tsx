import { useState, useRef, useEffect, useCallback } from "react";
import {
  useListOpenaiConversations,
  useCreateOpenaiConversation,
  useGetOpenaiConversation,
  useDeleteOpenaiConversation,
  getGetOpenaiConversationQueryKey,
  getListOpenaiConversationsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useChatStream } from "@/hooks/use-chat";
import { Send, Plus, Trash2, MessageSquare, Bot, User, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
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
    <div className="px-5 py-3 border-b bg-white/80 backdrop-blur-sm flex items-center gap-3 shrink-0">
      <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-muted text-xs font-medium text-muted-foreground border border-border">
        Context: {context.context}
      </span>
      <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-muted text-xs font-medium text-muted-foreground border border-border">
        Sub-context: {context.subContext}
      </span>
      <span className="text-xs text-muted-foreground ml-auto">
        Share what you want to do, and SAARTHI will auto-select the right context.
      </span>
    </div>
  );
}

function ChatMessage({ role, content, createdAt }: { role: string; content: string; createdAt?: string }) {
  const isUser = role === "user";

  return (
    <div className={`flex w-full mb-4 ${isUser ? "justify-end" : "justify-start"}`}>
      <div className={`flex gap-3 max-w-[85%] ${isUser ? "flex-row-reverse" : "flex-row"}`}>
        {/* Avatar */}
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
            isUser ? "bg-primary/10" : "bg-primary/10"
          }`}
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
              {format(new Date(createdAt), "h:mm a")} · Home
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function EmptyChatState({ onNewChat }: { onNewChat: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-6">
      <div className="w-20 h-20 rounded-2xl bg-primary/5 border border-primary/10 flex items-center justify-center mb-6">
        <MessageSquare size={32} className="text-primary/60" aria-hidden="true" />
      </div>
      <h2 className="text-2xl font-semibold text-foreground mb-2">
        Start a conversation with SAARTHI
      </h2>
      <p className="text-sm text-muted-foreground max-w-sm mb-8 leading-relaxed">
        Your AI teaching companion is ready to help you reflect, plan, and celebrate classroom wins.
      </p>
      <Button
        onClick={onNewChat}
        className="h-11 px-6 rounded-xl gap-2 text-sm font-medium"
        size="default"
      >
        <Plus size={18} aria-hidden="true" />
        New Chat
      </Button>
    </div>
  );
}

export function ChatPage() {
  const [activeConversationId, setActiveConversationId] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [chatContext, setChatContext] = useState<ChatContext>({
    context: "Not selected yet",
    subContext: "Waiting for intent",
  });
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: conversations, isLoading: isConversationsLoading } = useListOpenaiConversations();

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

  const createMutation = useCreateOpenaiConversation();
  const deleteMutation = useDeleteOpenaiConversation();

  const { sendMessage, isStreaming, streamedContent, streamContext } = useChatStream(
    activeConversationId,
    (ctx) => {
      if (ctx) setChatContext(ctx);
    }
  );

  // Update context from stream
  useEffect(() => {
    if (streamContext) {
      setChatContext(streamContext);
    }
  }, [streamContext]);

  // Scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      const viewport = scrollRef.current.querySelector("[data-radix-scroll-area-viewport]");
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    }
  }, [activeConversation?.messages, streamedContent]);

  const handleNewChat = useCallback(() => {
    createMutation.mutate(
      { data: { title: "New Chat" } },
      {
        onSuccess: (newConv) => {
          queryClient.invalidateQueries({
            queryKey: getListOpenaiConversationsQueryKey(),
          });
          setActiveConversationId(newConv.id);
          setChatContext({ context: "Not selected yet", subContext: "Waiting for intent" });
        },
      }
    );
  }, [createMutation, queryClient]);

  const handleDelete = useCallback(
    (e: React.MouseEvent, id: number) => {
      e.stopPropagation();
      deleteMutation.mutate(
        { id },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({
              queryKey: getListOpenaiConversationsQueryKey(),
            });
            if (activeConversationId === id) {
              setActiveConversationId(null);
              setChatContext({ context: "Not selected yet", subContext: "Waiting for intent" });
            }
            toast({ title: "Conversation deleted" });
          },
        }
      );
    },
    [deleteMutation, queryClient, activeConversationId, toast]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;

    let targetConvId = activeConversationId;

    if (!targetConvId) {
      try {
        const newConv = await createMutation.mutateAsync({
          data: { title: input.substring(0, 30) + "..." },
        });
        targetConvId = newConv.id;
        setActiveConversationId(targetConvId);
        queryClient.invalidateQueries({
          queryKey: getListOpenaiConversationsQueryKey(),
        });
      } catch {
        toast({ title: "Failed to create conversation", variant: "destructive" });
        return;
      }
    }

    const messageContent = input.trim();
    setInput("");

    // Optimistic user message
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
      {/* Conversation sidebar */}
      <div className="w-64 min-w-[64px] md:w-64 border-r bg-white flex flex-col hidden md:flex">
        <div className="p-3 border-b">
          <Button
            onClick={handleNewChat}
            className="w-full justify-start gap-2 h-10 rounded-lg text-sm font-medium"
            disabled={createMutation.isPending}
            aria-label="Start new chat"
          >
            {createMutation.isPending ? (
              <Loader2 className="animate-spin w-4 h-4" aria-hidden="true" />
            ) : (
              <Plus className="w-4 h-4" aria-hidden="true" />
            )}
            New Chat
          </Button>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-2 space-y-1">
            {isConversationsLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-12 rounded-lg bg-muted animate-pulse" />
              ))
            ) : conversations?.length === 0 ? (
              <div className="text-center p-4 text-xs text-muted-foreground">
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
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive shrink-0"
                    onClick={(e) => handleDelete(e, conv.id)}
                    aria-label={`Delete conversation ${conv.title || "Untitled"}`}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </Button>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Main chat area */}
      <div className="flex-1 flex flex-col h-full relative min-w-0">
        {/* Context bar */}
        <ContextBar context={chatContext} />

        {/* Messages area */}
        <ScrollArea className="flex-1 px-5 py-4" ref={scrollRef}>
          <div className="max-w-3xl mx-auto">
            {/* Empty state when no active conversation */}
            {!activeConversationId && !isActiveLoading && (
              <EmptyChatState onNewChat={handleNewChat} />
            )}

            {/* Loading skeleton */}
            {isActiveLoading && activeConversationId && (
              <div className="flex flex-col gap-4 animate-pulse">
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
              <div className="p-4 bg-destructive/10 text-destructive rounded-xl text-center text-sm">
                Failed to load conversation. Please try selecting another one.
              </div>
            )}

            {/* Welcome message for new conversation */}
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
              placeholder="Share what you want to do, and SAARTHI will auto-select the right context..."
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

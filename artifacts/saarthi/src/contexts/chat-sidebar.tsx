import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListOpenaiConversations,
  useCreateOpenaiConversation,
  useDeleteOpenaiConversation,
  getListOpenaiConversationsQueryKey,
} from "@workspace/api-client-react";

interface ChatSidebarContextValue {
  activeConversationId: number | null;
  setActiveConversationId: (id: number | null) => void;
  conversations: any[] | undefined;
  isLoading: boolean;
  handleNewChat: () => void;
  handleNewChatAsync: (title?: string) => Promise<{ id: number; title: string | null; createdAt: string }>;
  handleDelete: (id: number) => void;
  isCreating: boolean;
}

const ChatSidebarContext = createContext<ChatSidebarContextValue | null>(null);

export function ChatSidebarProvider({ children }: { children: ReactNode }) {
  const [activeConversationId, setActiveConversationId] = useState<number | null>(null);
  const queryClient = useQueryClient();

  const { data: conversations, isLoading } = useListOpenaiConversations();
  const createMutation = useCreateOpenaiConversation();
  const deleteMutation = useDeleteOpenaiConversation();

  const handleNewChat = useCallback(() => {
    createMutation.mutate(
      { data: { title: "New Chat" } },
      {
        onSuccess: (newConv) => {
          queryClient.invalidateQueries({
            queryKey: getListOpenaiConversationsQueryKey(),
          });
          setActiveConversationId(newConv.id);
        },
      }
    );
  }, [createMutation, queryClient]);

  const handleNewChatAsync = useCallback(
    (title?: string) => {
      return new Promise<{ id: number; title: string | null; createdAt: string }>((resolve, reject) => {
        createMutation.mutate(
          { data: { title: title || "New Chat" } },
          {
            onSuccess: (newConv) => {
              queryClient.invalidateQueries({
                queryKey: getListOpenaiConversationsQueryKey(),
              });
              setActiveConversationId(newConv.id);
              resolve(newConv);
            },
            onError: (err) => reject(err),
          }
        );
      });
    },
    [createMutation, queryClient]
  );

  const handleDelete = useCallback(
    (id: number) => {
      deleteMutation.mutate(
        { id },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({
              queryKey: getListOpenaiConversationsQueryKey(),
            });
            if (activeConversationId === id) {
              setActiveConversationId(null);
            }
          },
        }
      );
    },
    [deleteMutation, queryClient, activeConversationId]
  );

  return (
    <ChatSidebarContext.Provider
      value={{
        activeConversationId,
        setActiveConversationId,
        conversations,
        isLoading,
        handleNewChat,
        handleNewChatAsync,
        handleDelete,
        isCreating: createMutation.isPending,
      }}
    >
      {children}
    </ChatSidebarContext.Provider>
  );
}

export function useChatSidebar() {
  const ctx = useContext(ChatSidebarContext);
  if (!ctx) throw new Error("useChatSidebar must be used within ChatSidebarProvider");
  return ctx;
}

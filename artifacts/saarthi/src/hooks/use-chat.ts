import { useState, useCallback, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetOpenaiConversationQueryKey } from "@workspace/api-client-react";

interface ChatContext {
  context: string;
  subContext: string;
}

export function useChatStream(
  conversationId: number | null,
  onContextUpdate?: (ctx: ChatContext | null) => void
) {
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamedContent, setStreamedContent] = useState("");
  const [streamContext, setStreamContext] = useState<ChatContext | null>(null);
  const queryClient = useQueryClient();
  const abortControllerRef = useRef<AbortController | null>(null);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!conversationId) return;

      setIsStreaming(true);
      setStreamedContent("");
      setStreamContext(null);

      abortControllerRef.current = new AbortController();

      try {
        const response = await fetch(
          `${import.meta.env.BASE_URL}api/openai/conversations/${conversationId}/messages`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ content }),
            signal: abortControllerRef.current.signal,
          }
        );

        if (!response.ok) {
          throw new Error("Failed to send message");
        }

        const reader = response.body?.getReader();
        const decoder = new TextDecoder();

        if (reader) {
          let buffer = "";
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n\n");
            buffer = lines.pop() || "";

            for (const line of lines) {
              if (line.startsWith("data: ")) {
                try {
                  const data = JSON.parse(line.slice(6));
                  if (data.content) {
                    setStreamedContent((prev) => prev + data.content);
                  }
                  if (data.context && data.subContext) {
                    const ctx = { context: data.context, subContext: data.subContext };
                    setStreamContext(ctx);
                    onContextUpdate?.(ctx);
                  }
                  if (data.done) {
                    queryClient.invalidateQueries({
                      queryKey: getGetOpenaiConversationQueryKey(conversationId),
                    });
                    break;
                  }
                } catch (e) {
                  console.error("Error parsing SSE chunk", e);
                }
              }
            }
          }
        }
      } catch (error: any) {
        if (error.name !== "AbortError") {
          console.error("Chat stream error:", error);
        }
      } finally {
        setIsStreaming(false);
        abortControllerRef.current = null;
      }
    },
    [conversationId, queryClient, onContextUpdate]
  );

  const stopStream = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }, []);

  return {
    sendMessage,
    isStreaming,
    streamedContent,
    streamContext,
    stopStream,
  };
}

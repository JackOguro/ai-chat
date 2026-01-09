"use client";

import { useState, useCallback, useEffect } from "react";
import type { Message, StreamChunk } from "@/lib/api";
import { createSession, sendMessage } from "@/lib/api";

interface UseChatReturn {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  sessionId: string | null;
  send: (content: string) => Promise<void>;
  clearError: () => void;
}

export function useChat(): UseChatReturn {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);

  // Initialize session on mount
  useEffect(() => {
    const initSession = async () => {
      try {
        const { id } = await createSession();
        setSessionId(id);
      } catch (err) {
        setError("Failed to initialize chat session");
        console.error(err);
      }
    };

    initSession();
  }, []);

  const send = useCallback(
    async (content: string) => {
      if (!sessionId || !content.trim() || isLoading) return;

      setError(null);
      setIsLoading(true);

      // Add user message
      const userMessage: Message = {
        role: "user",
        content: content.trim(),
        createdAt: new Date(),
      };
      setMessages((prev) => [...prev, userMessage]);

      // Prepare for assistant response
      let assistantContent = "";
      const assistantMessage: Message = {
        role: "assistant",
        content: "",
        createdAt: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);

      try {
        await sendMessage(sessionId, content.trim(), (chunk: StreamChunk) => {
          if (chunk.type === "chunk") {
            assistantContent += chunk.content;
            setMessages((prev) => {
              const newMessages = [...prev];
              const lastMessage = newMessages[newMessages.length - 1];
              if (lastMessage && lastMessage.role === "assistant") {
                lastMessage.content = assistantContent;
              }
              return newMessages;
            });
          } else if (chunk.type === "error") {
            setError(chunk.content);
          }
        });
      } catch (err) {
        setError("Failed to send message. Please try again.");
        console.error(err);
        // Remove the empty assistant message on error
        setMessages((prev) => prev.slice(0, -1));
      } finally {
        setIsLoading(false);
      }
    },
    [sessionId, isLoading]
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    messages,
    isLoading,
    error,
    sessionId,
    send,
    clearError,
  };
}

"use client";

import { useChat } from "@/hooks/useChat";
import { MessageList } from "./MessageList";
import { MessageInput } from "./MessageInput";
import { ErrorBanner } from "./ErrorBanner";
import { LoadingIndicator } from "./LoadingIndicator";

export function ChatContainer() {
  const { messages, isLoading, error, sessionId, send, clearError } = useChat();

  if (!sessionId) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <LoadingIndicator />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full">
      {error && <ErrorBanner message={error} onDismiss={clearError} />}
      <MessageList messages={messages} isLoading={isLoading} />
      <MessageInput onSend={send} isLoading={isLoading} />
    </div>
  );
}

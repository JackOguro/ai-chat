"use client";

import { ChatContainer } from "@/components/ChatContainer";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col bg-[var(--background)]">
      <header className="border-b border-[var(--border)] px-4 py-3 md:px-6">
        <h1 className="text-lg font-semibold text-[var(--foreground)]">
          AI Chat Bot
        </h1>
      </header>
      <ChatContainer />
    </main>
  );
}

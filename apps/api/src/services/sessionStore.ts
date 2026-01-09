// In-memory session store (no database required)

interface Message {
  role: "user" | "assistant";
  content: string;
  createdAt: Date;
}

interface Session {
  id: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
}

class SessionStore {
  private sessions: Map<string, Session> = new Map();

  create(): Session {
    const id = crypto.randomUUID();
    const now = new Date();
    const session: Session = {
      id,
      messages: [],
      createdAt: now,
      updatedAt: now,
    };
    this.sessions.set(id, session);
    return session;
  }

  get(id: string): Session | undefined {
    return this.sessions.get(id);
  }

  addMessage(id: string, role: "user" | "assistant", content: string): boolean {
    const session = this.sessions.get(id);
    if (!session) return false;

    session.messages.push({
      role,
      content,
      createdAt: new Date(),
    });
    session.updatedAt = new Date();
    return true;
  }

  getMessages(id: string): Message[] {
    const session = this.sessions.get(id);
    return session?.messages || [];
  }
}

export const sessionStore = new SessionStore();
export type { Message, Session };

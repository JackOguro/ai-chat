import { Hono } from "hono";
import { sessionStore } from "../services/sessionStore.js";

const sessionRoutes = new Hono();

// POST /api/sessions - Create a new chat session
sessionRoutes.post("/", async (c) => {
  try {
    const session = sessionStore.create();

    return c.json({
      id: session.id,
      createdAt: session.createdAt,
    });
  } catch (error) {
    console.error("Session creation error:", error);
    return c.json({ error: "Failed to create session" }, 500);
  }
});

// GET /api/sessions/:id - Get a chat session
sessionRoutes.get("/:id", async (c) => {
  const id = c.req.param("id");

  try {
    const session = sessionStore.get(id);

    if (!session) {
      return c.json({ error: "Session not found" }, 404);
    }

    return c.json({
      id: session.id,
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
      messages: session.messages,
    });
  } catch (error) {
    console.error("Session retrieval error:", error);
    return c.json({ error: "Failed to retrieve session" }, 500);
  }
});

export { sessionRoutes };

import { Hono } from "hono";
import { streamSSE } from "hono/streaming";
import { z } from "zod";
import Anthropic from "@anthropic-ai/sdk";
import { sessionStore } from "../services/sessionStore.js";

const chatRoutes = new Hono();

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const SYSTEM_PROMPT = `You are a friendly and entertaining AI assistant.
Your goal is to engage users in fun, interesting conversations.
Be creative, witty, and helpful while maintaining a positive tone.
Feel free to use humor and make the conversation enjoyable.`;

// デバッグモード: trueの場合、APIを呼び出さずにモックレスポンスを返す
const DEBUG_MODE = true;

const chatRequestSchema = z.object({
  sessionId: z.string(),
  message: z.string().min(1),
});

// POST /api/chat - Send message and get streaming response
chatRoutes.post("/", async (c) => {
  const body = await c.req.json();
  const result = chatRequestSchema.safeParse(body);

  if (!result.success) {
    return c.json({ error: "Invalid request", details: result.error }, 400);
  }

  const { sessionId, message } = result.data;

  // Get existing session
  const session = sessionStore.get(sessionId);

  if (!session) {
    return c.json({ error: "Session not found" }, 404);
  }

  // Get conversation history for context
  const history = sessionStore.getMessages(sessionId);

  // Add user message
  sessionStore.addMessage(sessionId, "user", message);

  // Stream response using SSE
  return streamSSE(c, async (stream) => {
    try {
      let fullResponse = "";

      if (DEBUG_MODE) {
        // デバッグモード: モックレスポンスを返す
        const mockResponse = `こんにちは！あなたのメッセージ「${message}」を受け取りました。\n\nこれはデバッグモードのレスポンスです。APIキーを設定して本番モードに切り替えると、実際のAIと会話できます。`;
        const chunks = mockResponse.split("");

        for (const chunk of chunks) {
          fullResponse += chunk;
          await stream.writeSSE({
            data: JSON.stringify({ type: "chunk", content: chunk }),
            event: "message",
          });
          // ストリーミング風に少し遅延
          await new Promise((resolve) => setTimeout(resolve, 30));
        }
      } else {
        // 本番モード: Anthropic APIを呼び出す
        const messages: Anthropic.MessageParam[] = [
          ...history.map((msg) => ({
            role: msg.role as "user" | "assistant",
            content: msg.content,
          })),
          { role: "user" as const, content: message },
        ];

        const response = await anthropic.messages.stream({
          model: "claude-sonnet-4-20250514",
          max_tokens: 4096,
          system: SYSTEM_PROMPT,
          messages,
        });

        for await (const event of response) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            const chunk = event.delta.text;
            fullResponse += chunk;
            await stream.writeSSE({
              data: JSON.stringify({ type: "chunk", content: chunk }),
              event: "message",
            });
          }
        }
      }

      // Save assistant response to session
      sessionStore.addMessage(sessionId, "assistant", fullResponse);

      // Send completion event
      await stream.writeSSE({
        data: JSON.stringify({ type: "done", content: fullResponse }),
        event: "message",
      });
    } catch (error) {
      console.error("Chat error:", error);

      let errorMessage = "An error occurred while processing your message";

      if (error instanceof Anthropic.BadRequestError) {
        const errorBody = error.error as { error?: { message?: string } };
        if (errorBody?.error?.message?.includes("credit balance")) {
          errorMessage =
            "APIクレジットが不足しています。Anthropic Consoleでクレジットを購入してください。";
        } else {
          errorMessage = errorBody?.error?.message || errorMessage;
        }
      } else if (error instanceof Anthropic.AuthenticationError) {
        errorMessage = "APIキーが無効です。正しいAPIキーを設定してください。";
      } else if (error instanceof Anthropic.RateLimitError) {
        errorMessage =
          "リクエスト制限に達しました。しばらく待ってから再試行してください。";
      }

      await stream.writeSSE({
        data: JSON.stringify({
          type: "error",
          content: errorMessage,
        }),
        event: "message",
      });
    }
  });
});

export { chatRoutes };

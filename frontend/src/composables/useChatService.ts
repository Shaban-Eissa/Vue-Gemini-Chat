import { ref } from "vue";

export type ChatMessage = { role: "user" | "assistant"; content: string };

export interface AskRequestBody {
  question: string;
}

export interface AskResponseBody {
  answer: string;
}

export function useChatService() {
  const baseUrl = import.meta.env.VITE_BACKEND_URL;

  async function ask(question: string): Promise<AskResponseBody> {
    const res = await fetch(`${baseUrl}/ask`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question } satisfies AskRequestBody),
    });

    if (!res.ok) {
      throw new Error("Failed to fetch answer");
    }

    return (await res.json()) as AskResponseBody;
  }

  return { ask };
}

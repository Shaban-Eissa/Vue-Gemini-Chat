<template>
  <div class="h-full p-4 md:p-6 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-950">
    <div class="w-full h-full max-w-5xl mx-auto">
      <!-- Header -->
      <div
        class="mb-5 rounded-2xl bg-white dark:bg-gray-800 shadow border border-gray-200 dark:border-gray-700 p-4 md:p-5 flex items-center justify-between">
        <div class="flex items-start gap-3 md:gap-4">
          <div
            class="h-10 w-10 md:h-12 md:w-12 rounded-full bg-blue-600 text-white grid place-items-center font-semibold shadow-sm">
            AI
          </div>
          <div>
            <div class="text-lg md:text-xl font-semibold text-gray-900 dark:text-gray-100 leading-tight">
              Vue Code Chat
            </div>
            <div class="text-xs md:text-sm text-gray-600 dark:text-gray-400">
              Ask questions about your codebase with RAG context.
            </div>
            <div class="mt-2 flex flex-wrap items-center gap-1.5 md:gap-2 text-[11px] md:text-xs">
              <span class="inline-flex items-center gap-1.5 rounded-full border border-blue-200 dark:border-blue-800
                bg-blue-50 dark:bg-blue-900/30 px-2.5 py-0.5 text-blue-700 dark:text-blue-300 whitespace-nowrap">
                Model: {{ modelName }}
              </span>
              <span class="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 dark:border-emerald-800
                bg-emerald-50 dark:bg-emerald-900/30 px-2.5 py-0.5 text-emerald-700 dark:text-emerald-300 whitespace-nowrap">
                Embeddings: {{ embeddingModel }}
              </span>
              <span class="inline-flex items-center gap-1.5 rounded-full border border-gray-200 dark:border-gray-700
                bg-gray-50 dark:bg-gray-800 px-2.5 py-0.5 text-gray-700 dark:text-gray-300 whitespace-nowrap">
                TopK: {{ topK }}
              </span>
              <span class="inline-flex items-center gap-1.5 rounded-full border border-purple-200 dark:border-purple-800
                bg-purple-50 dark:bg-purple-900/30 px-2.5 py-0.5 text-purple-700 dark:text-purple-300 truncate
                max-w-[220px] md:max-w-none">
                API: {{ backendUrl }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Chat window -->
      <div class="flex flex-col h-[calc(100vh-220px)]">
        <div
          ref="scrollContainer"
          class="flex-1 overflow-y-auto scroll-smooth rounded-2xl border border-gray-200 dark:border-gray-700 p-4 md:p-5 space-y-4 md:space-y-5 bg-white dark:bg-gray-900">

          <div v-for="(m, i) in messages" :key="i" class="w-full">
            <div class="flex items-start gap-3 md:gap-4" :class="{ 'flex-row-reverse': m.role === 'user' }">
              <div
                class="h-8 w-8 md:h-9 md:w-9 rounded-full grid place-items-center text-[10px] md:text-xs font-semibold shadow-sm"
                :class="{
                  'bg-blue-600 text-white': m.role === 'user',
                  'bg-gray-700 text-white dark:bg-gray-600': m.role === 'assistant'
                }">
                {{ m.role === 'user' ? 'U' : 'AI' }}
              </div>
              <div
                class="relative max-w-[90%] md:max-w-[75%] px-3.5 md:px-4 py-2.5 md:py-3 rounded-2xl border text-[0.95rem] md:text-base leading-6 md:leading-7 message-content"
                :class="{
                  'ml-auto bg-blue-50 text-blue-900 border-blue-200': m.role === 'user',
                  'mr-auto bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 border-gray-200 dark:border-gray-700': m.role === 'assistant'
                }">
                <div v-html="renderedContent(m)"></div>
              </div>
            </div>
          </div>

          <!-- Loading indicator -->
          <div v-if="isSending" class="w-full">
            <div class="flex items-start gap-3 md:gap-4">
              <div
                class="h-8 w-8 md:h-9 md:w-9 rounded-full grid place-items-center text-[10px] md:text-xs font-semibold bg-gray-700 text-white">
                AI
              </div>
              <div
                class="mr-auto max-w-[90%] md:max-w-[75%] px-3.5 md:px-4 py-2.5 md:py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-gray-200">
                <span class="inline-flex gap-1">
                  <span class="animate-bounce">•</span>
                  <span class="animate-bounce [animation-delay:150ms]">•</span>
                  <span class="animate-bounce [animation-delay:300ms]">•</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Input -->
        <div class="mt-4 sticky bottom-0 bg-gradient-to-t from-white dark:from-gray-900 pt-4">
          <div class="relative">
            <input
              v-model="input"
              @keydown.enter.prevent="onTextareaEnter"
              type="text"
              placeholder="Ask anything about your code…"
              class="w-full h-14 md:h-16 pr-14 md:pr-16 border border-gray-300 dark:border-gray-700 rounded-2xl px-4
                focus:outline-none focus:ring-2 focus:ring-blue-300 dark:bg-gray-800 dark:text-gray-100
                placeholder:text-gray-400 dark:placeholder:text-gray-500 text-[0.95rem] md:text-base" />
            <button
              :disabled="!canSend"
              @click="send"
              class="absolute bottom-2 right-2 inline-grid place-items-center h-10 w-10 md:h-12 md:w-12 rounded-full
                bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white shadow disabled:opacity-50 disabled:cursor-not-allowed">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 md:h-6 md:w-6" viewBox="0 0 24 24" fill="currentColor">
                <path d="M2.01 21 23 12 2.01 3 2 10l15 2-15 2z"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { marked } from "marked";
import { useChatService, type ChatMessage } from "../composables/useChatService";

const { ask } = useChatService();

const messages = ref<ChatMessage[]>([]);
const input = ref("");
const isSending = ref(false);

const modelName = "gemini-2.5-flash";
const embeddingModel = "text-embedding-004";
const topK = 3;
const backendUrl = import.meta.env.VITE_BACKEND_URL;

const canSend = computed(() => !isSending.value && input.value.trim().length > 0);

function renderedContent(message: ChatMessage): string {
  if (message.role === "assistant") {
    return marked.parse(message.content, { async: false }) as string;
  }
  return message.content;
}

async function send() {
  const text = input.value.trim();
  if (!text) return;
  isSending.value = true;
  messages.value.push({ role: "user", content: text });
  input.value = "";

  try {
    const reply = await ask(text);
    messages.value.push({ role: "assistant", content: reply.answer ?? "No answer." });
  } catch (err) {
    messages.value.push({ role: "assistant", content: "⚠️ Something went wrong, try again." });
  } finally {
    isSending.value = false;
  }
}

function onTextareaEnter(e: KeyboardEvent) {
  if (e.shiftKey) return;
  if (!canSend.value) return;
  send();
}
</script>

<style scoped>
.message-content {
  overflow: hidden;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  word-break: break-word;
}
.message-content :where(p, ul, ol, pre, code, blockquote, h1, h2, h3, h4, h5, h6) {
  max-width: 100%;
}
.message-content pre {
  overflow: auto;
  padding: 0.75rem;
  border-radius: 0.75rem;
  background-color: rgb(17 24 39 / 0.7);
  color: #e5e7eb;
  white-space: pre;
}
.message-content code:not(pre code) {
  background-color: rgba(31, 41, 55, 0.08);
  padding: 0.1rem 0.35rem;
  border-radius: 0.375rem;
}
</style>

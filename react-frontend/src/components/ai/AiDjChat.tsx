// src/components/AiDjChat.tsx
import { useState, type FormEvent } from "react";
import { useChat } from "@ai-sdk/react";
import { djChatTransport } from "../../aiTransport";
// import { djChatTransport } from "../lib/aiTransport";

export function AiDjChat() {
  const [input, setInput] = useState("");

  const { messages, sendMessage, status, stop, error } = useChat({
    transport: djChatTransport,
  });

  const isBusy = status === "submitted" || status === "streaming";

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || isBusy) return;

    sendMessage({ text });
    setInput("");
  };

  return (
    <div className="flex flex-col h-[min(60dvh,500px)] sm:h-[min(70dvh,500px)] w-full max-w-xl mx-auto p-3 sm:p-4 bg-zinc-900 text-white rounded-xl border border-zinc-800 overflow-hidden">
      {/* Streamed Messages */}
      <div className="flex-1 min-h-0 overflow-y-auto space-y-2.5 sm:space-y-3 mb-3 sm:mb-4 pr-1">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`p-2.5 sm:p-3 rounded-lg text-xs sm:text-sm break-words ${
              message.role === "user"
                ? "bg-emerald-600 ml-auto max-w-[85%] sm:max-w-[80%]"
                : "bg-zinc-800 mr-auto max-w-[90%] sm:max-w-[85%]"
            }`}
          >
            {message.parts.map((part, idx) =>
              part.type === "text" ? (
                <p key={idx} className="whitespace-pre-wrap break-words">
                  {part.text}
                </p>
              ) : null,
            )}
          </div>
        ))}

        {status === "submitted" && (
          <p className="text-xs text-zinc-400 animate-pulse">
            Soundwave DJ is thinking...
          </p>
        )}

        {error && (
          <p className="text-xs text-red-400">
            Failed to reach AI DJ. Please try again.
          </p>
        )}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-1.5 sm:gap-2 min-w-0"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Soundwave DJ for tracks or a vibe..."
          disabled={isBusy}
          className="min-w-0 flex-1 px-2.5 sm:px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-base sm:text-sm focus:outline-none focus:border-emerald-500"
        />

        {isBusy ? (
          <button
            type="button"
            onClick={() => stop()}
            className="shrink-0 px-3 sm:px-4 py-2 rounded-lg bg-red-600 text-xs sm:text-sm font-medium"
          >
            Stop
          </button>
        ) : (
          <button
            type="submit"
            disabled={!input.trim()}
            className="shrink-0 px-3 sm:px-4 py-2 rounded-lg bg-emerald-500 text-black text-xs sm:text-sm font-medium disabled:opacity-50"
          >
            Send
          </button>
        )}
      </form>
    </div>
  );
}

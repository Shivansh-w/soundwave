import { DefaultChatTransport } from "ai";
import { apiUrl, refreshSession } from "./api";

const fetchWithAuthRefresh: typeof fetch = async (input, init) => {
  const requestOptions: RequestInit = {
    ...init,
    credentials: "include",
  };

  // 1. Send the streaming request with httpOnly cookies
  let response = await fetch(input, requestOptions);

  // 2. If 15m accessToken expired, refresh via your Axios refreshClient and replay once
  if (response.status === 401) {
    try {
      await refreshSession();
      response = await fetch(input, requestOptions);
    } catch {
      return response;
    }
  }

  return response;
};

export const djChatTransport = new DefaultChatTransport({
  api: `${apiUrl}/api/ai/chat`,
  credentials: "include",
  fetch: fetchWithAuthRefresh,
});

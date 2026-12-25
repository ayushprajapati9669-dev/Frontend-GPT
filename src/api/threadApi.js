class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function requestJSON(url, options) {
  let response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new ApiError("Unable to reach the server. Please try again.", 0);
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new ApiError("The server returned an invalid response.", response.status);
  }

  if (!response.ok) {
    const message =
      typeof data?.error === "string"
        ? data.error
        : `Request failed with status ${response.status}.`;
    throw new ApiError(message, response.status);
  }

  return data;
}

function isThread(thread) {
  return (
    thread !== null &&
    typeof thread === "object" &&
    typeof thread.threadId === "string" &&
    thread.threadId.length > 0 &&
    typeof thread.title === "string"
  );
}

function isMessage(message) {
  return (
    message !== null &&
    typeof message === "object" &&
    (message.role === "user" || message.role === "assistant") &&
    typeof message.content === "string"
  );
}

export async function fetchThreads() {
  const data = await requestJSON("/api/thread");
  if (!Array.isArray(data) || !data.every(isThread)) {
    throw new ApiError("The server returned an invalid thread list.", 502);
  }
  return data;
}

export async function fetchThreadMessages(threadId) {
  const data = await requestJSON(
    `/api/thread/${encodeURIComponent(threadId)}`,
  );
  if (!Array.isArray(data) || !data.every(isMessage)) {
    throw new ApiError("The server returned invalid thread messages.", 502);
  }
  return data;
}

export async function deleteThread(threadId) {
  const data = await requestJSON(
    `/api/thread/${encodeURIComponent(threadId)}`,
    { method: "DELETE" },
  );
  if (typeof data?.success !== "string") {
    throw new ApiError("The server returned an invalid delete response.", 502);
  }
  return data;
}

export async function sendChatMessage(threadId, message) {
  const data = await requestJSON("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ threadId, message }),
  });

  if (
    typeof data?.reply !== "string" ||
    data.reply.length === 0 ||
    !isThread(data.thread)
  ) {
    throw new ApiError("The server returned an invalid chat response.", 502);
  }
  return data;
}

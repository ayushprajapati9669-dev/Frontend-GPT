import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import {
  deleteThread,
  fetchThreadMessages,
  fetchThreads,
  sendChatMessage,
} from "../src/api/threadApi.js";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

test("fetchThreads accepts the array contract from GET /api/thread", async () => {
  const expected = [{ threadId: "thread-1", title: "Hello" }];
  globalThis.fetch = async (url) => {
    assert.equal(url, "/api/thread");
    return Response.json(expected);
  };

  assert.deepEqual(await fetchThreads(), expected);
});

test("fetchThreads rejects an error object instead of treating it as a list", async () => {
  globalThis.fetch = async () =>
    Response.json({ error: "failed to fetch threads" }, { status: 500 });

  await assert.rejects(fetchThreads(), /failed to fetch threads/);
});

test("fetchThreads rejects malformed successful responses", async () => {
  globalThis.fetch = async () => Response.json({ threads: [] });

  await assert.rejects(fetchThreads(), /invalid thread list/);
});

test("fetchThreadMessages validates the message array contract", async () => {
  const expected = [{ role: "user", content: "Hello" }];
  globalThis.fetch = async (url) => {
    assert.equal(url, "/api/thread/thread%2F1");
    return Response.json(expected);
  };

  assert.deepEqual(await fetchThreadMessages("thread/1"), expected);
});

test("fetchThreadMessages rejects an error object instead of treating it as messages", async () => {
  globalThis.fetch = async () =>
    Response.json({ error: "thread not found" }, { status: 404 });

  await assert.rejects(fetchThreadMessages("missing"), /thread not found/);
});

test("deleteThread sends DELETE and accepts the success response contract", async () => {
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "/api/thread/thread-1");
    assert.equal(options.method, "DELETE");
    return Response.json({ success: "thread deleted successfully" });
  };

  assert.deepEqual(await deleteThread("thread-1"), {
    success: "thread deleted successfully",
  });
});

test("sendChatMessage posts to a same-origin API URL and validates its response", async () => {
  const expected = {
    reply: "Hi",
    thread: { threadId: "thread-1", title: "Hello" },
  };
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "/api/chat");
    assert.deepEqual(JSON.parse(options.body), {
      threadId: "thread-1",
      message: "Hello",
    });
    return Response.json(expected);
  };

  assert.deepEqual(await sendChatMessage("thread-1", "Hello"), expected);
});

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearConversation,
  loadConversation,
  MAX_STORED,
  saveConversation,
  type StoredMsg,
} from "./copilot-chat-store";

// A tiny in-memory sessionStorage stand-in (node env has no DOM). `throwOn` lets
// a test simulate a disabled / quota-full store to prove the no-throw contract.
function fakeStorage(throwOn?: "get" | "set" | "remove") {
  const map = new Map<string, string>();
  return {
    map,
    impl: {
      getItem: (k: string) => {
        if (throwOn === "get") throw new Error("blocked");
        return map.has(k) ? map.get(k)! : null;
      },
      setItem: (k: string, v: string) => {
        if (throwOn === "set") throw new Error("quota");
        map.set(k, v);
      },
      removeItem: (k: string) => {
        if (throwOn === "remove") throw new Error("blocked");
        map.delete(k);
      },
    } as unknown as Storage,
  };
}

function useStorage(throwOn?: "get" | "set" | "remove") {
  const fs = fakeStorage(throwOn);
  vi.stubGlobal("window", { sessionStorage: fs.impl });
  return fs;
}

const msg = (id: number, role: "user" | "assistant", text: string): StoredMsg => ({ id, role, text });

describe("copilot-chat-store", () => {
  beforeEach(() => vi.unstubAllGlobals());
  afterEach(() => vi.unstubAllGlobals());

  it("round-trips a conversation", () => {
    useStorage();
    const convo = [msg(0, "assistant", "Hi!"), msg(1, "user", "Wind in Berlin?"), msg(2, "assistant", "Breezy.")];
    saveConversation(convo);
    expect(loadConversation()).toEqual(convo);
  });

  it("preserves status + query on assistant messages", () => {
    useStorage();
    const convo: StoredMsg[] = [{ id: 5, role: "assistant", text: "Local answer.", status: "degraded", query: "weather?" }];
    saveConversation(convo);
    const back = loadConversation();
    expect(back[0]).toMatchObject({ id: 5, status: "degraded", query: "weather?" });
  });

  it("returns [] when nothing is stored", () => {
    useStorage();
    expect(loadConversation()).toEqual([]);
  });

  it("drops the transient `thinking` placeholder and empty-text bubbles when saving", () => {
    useStorage();
    saveConversation([
      msg(0, "user", "q"),
      { id: 1, role: "assistant", text: "", thinking: true },
      msg(2, "assistant", "answer"),
    ]);
    const back = loadConversation();
    expect(back.map((m) => m.id)).toEqual([0, 2]);
  });

  it("caps stored history to the last MAX_STORED", () => {
    useStorage();
    const many = Array.from({ length: MAX_STORED + 15 }, (_, i) => msg(i, i % 2 ? "assistant" : "user", `m${i}`));
    saveConversation(many);
    const back = loadConversation();
    expect(back.length).toBe(MAX_STORED);
    expect(back[0].id).toBe(15); // the oldest 15 were dropped
    expect(back[back.length - 1].id).toBe(MAX_STORED + 14);
  });

  it("clearConversation forgets the saved chat", () => {
    useStorage();
    saveConversation([msg(0, "user", "q")]);
    clearConversation();
    expect(loadConversation()).toEqual([]);
  });

  it("saving an all-empty/thinking-only conversation clears the key", () => {
    const fs = useStorage();
    saveConversation([msg(0, "user", "q")]);
    expect(fs.map.size).toBe(1);
    saveConversation([{ id: 1, role: "assistant", text: "", thinking: true }]);
    expect(fs.map.size).toBe(0); // nothing meaningful left → key removed
  });

  it("ignores a corrupt / non-array payload", () => {
    const fs = useStorage();
    fs.map.set("weathervio.copilot.conversation", "{not json");
    expect(loadConversation()).toEqual([]);
    fs.map.set("weathervio.copilot.conversation", JSON.stringify({ nope: true }));
    expect(loadConversation()).toEqual([]);
  });

  it("filters out malformed entries but keeps valid ones", () => {
    const fs = useStorage();
    fs.map.set(
      "weathervio.copilot.conversation",
      JSON.stringify([{ id: 0, role: "user", text: "ok" }, { id: "x", role: "user", text: "bad" }, { role: "assistant", text: "noid" }, { id: 2, role: "assistant", text: "ok2" }]),
    );
    expect(loadConversation().map((m) => m.id)).toEqual([0, 2]);
  });

  it("never throws when storage is unavailable (no window)", () => {
    // window is unstubbed → undefined → store() returns null on every path.
    expect(() => saveConversation([msg(0, "user", "q")])).not.toThrow();
    expect(loadConversation()).toEqual([]);
    expect(() => clearConversation()).not.toThrow();
  });

  it("never throws when storage access itself throws (privacy mode / quota)", () => {
    useStorage("set");
    expect(() => saveConversation([msg(0, "user", "q")])).not.toThrow();
    useStorage("get");
    expect(loadConversation()).toEqual([]);
    useStorage("remove");
    expect(() => clearConversation()).not.toThrow();
  });
});

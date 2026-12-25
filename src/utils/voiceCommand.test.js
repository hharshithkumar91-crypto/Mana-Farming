import { describe, it, expect } from "vitest";
import { resolveVoiceCommand } from "./voiceCommand.js";

describe("Mana Voice Navigation", () => {
  it("routes explicit navigation commands in English, Telugu, and Hindi", () => {
    expect(resolveVoiceCommand("Open crop library")).toEqual({
      type: "navigate",
      path: "/research",
      transcript: "Open crop library",
    });
    expect(resolveVoiceCommand("Go to Mana Plant Scanner")).toEqual({
      type: "navigate",
      path: "/scan",
      transcript: "Go to Mana Plant Scanner",
    });
    expect(resolveVoiceCommand("పంటలు")).toEqual({
      type: "navigate",
      path: "/research",
      transcript: "పంటలు",
    });
    expect(resolveVoiceCommand("बाज़ार")).toEqual({
      type: "navigate",
      path: "/market",
      transcript: "बाज़ार",
    });
  });

  it("falls back cleanly to universal search for crop or product queries", () => {
    expect(resolveVoiceCommand("Guntur chilli seeds")).toEqual({
      type: "search",
      query: "Guntur chilli seeds",
    });
    expect(resolveVoiceCommand("   ")).toEqual({
      type: "empty",
      query: "",
    });
  });
});

import { describe, it, expect } from "vitest";
import { t, setLang, getLang } from "./i18n.js";

describe("Multilingual i18n (EN / TE / HI)", () => {
  it("resolves English, Telugu, and Hindi strings and falls back safely", () => {
    expect(t("openScanner", "en")).toBe("Open Mana Plant Scanner");
    expect(t("openScanner", "te")).toBe("మన ప్లాంట్ స్కానర్ తెరవండి");
    expect(t("openScanner", "hi")).toBe("मना प्लांट स्कैनर खोलें");
    expect(t("openScanner", "unknown")).toBe("Open Mana Plant Scanner");
  });

  it("persists language preference changes cleanly", () => {
    setLang("hi");
    expect(getLang()).toBe("hi");
    setLang("te");
    expect(getLang()).toBe("te");
    setLang("en");
    expect(getLang()).toBe("en");
  });
});

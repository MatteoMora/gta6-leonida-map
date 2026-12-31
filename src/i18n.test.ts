import { describe, expect, it } from "vitest";
import { dirOf, format, pickLang, t } from "./i18n";
import { en } from "./i18n/en";
import { it as itDict } from "./i18n/it";

describe("pickLang", () => {
  it("prefers the URL, then the stored choice, then the browser", () => {
    expect(pickLang("it", "en", ["en-US"])).toBe("it");
    expect(pickLang(null, "it", ["en-US"])).toBe("it");
    expect(pickLang(null, null, ["it-IT", "en"])).toBe("it");
  });
  it("skips unknown languages and falls back to English", () => {
    expect(pickLang("xx", "toString", ["fr", "nl"])).toBe("en");
    expect(pickLang(null, null, ["fr", "IT-ch"])).toBe("it");
    expect(pickLang(null, null, [])).toBe("en");
  });
});

describe("dirOf", () => {
  it("reads left to right: no supported language is right to left", () => {
    expect(dirOf()).toBe("ltr");
  });
});

describe("t", () => {
  it("fills placeholders and leaves unknown ones as they are", () => {
    expect(t("countOf", { got: 3, total: 10 }, "it")).toBe("3 di 10");
    expect(format("{a} and {b}", { a: 1 })).toBe("1 and {b}");
  });
  it("defaults to English in tests, where there is no browser", () => {
    expect(t("filters")).toBe("Filters");
  });
});

describe("dictionaries", () => {
  // Every language must keep the placeholders the English string has, or values would go missing.
  const holes = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  for (const [name, dict] of Object.entries({ it: itDict })) {
    it(`${name} keeps every placeholder`, () => {
      for (const key of Object.keys(en) as (keyof typeof en)[])
        expect(holes(dict[key]), `${name}.${key}`).toEqual(holes(en[key]));
    });
  }
});

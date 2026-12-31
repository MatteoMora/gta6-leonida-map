import { describe, expect, it } from "vitest";
import { buildHubs, slug } from "./export-hubs";
import { pageLang } from "./page-lang";

const site = "https://example.github.io/gta6";
const items = [
  {
    id: "meteorite-001",
    name: "Meteorite Fragment",
    kind: "meteorite",
    district: "Key Lento",
    hasPage: true,
    detail: "",
  },
  {
    id: "meteorite-002",
    name: "Meteorite Fragment",
    kind: "meteorite",
    district: "Hamlet",
    hasPage: false,
    detail: "",
  },
  { id: "L13", name: "Albany Hotel", kind: "hotel", district: "Vice Beach", hasPage: true, detail: "" },
];
const kinds = [
  { key: "meteorite", name: "Meteorites", group: "Collectibles" },
  { key: "hotel", name: "Hotels", group: "Places" },
  { key: "treasure", name: "Treasures", group: "Collectibles" },
];
const pages = new Map(buildHubs(items, kinds, ["Collectibles", "Places"], site));

describe("list pages", () => {
  it("makes one per category with locations, one per district and a browse index, at readable paths", () => {
    expect([...pages.keys()].sort()).toEqual(
      ["browse/", "c/hotels/", "c/meteorites/", "d/hamlet/", "d/key-lento/", "d/vice-beach/"].sort(),
    );
    expect(slug("Fences and Pay 'n' Spray")).toBe("fences-and-pay-n-spray");
  });

  it("links a location to its page when it has one, and to its pin on the map otherwise", () => {
    const html = pages.get("c/meteorites/")!;
    expect(html).toContain('<a href="../../l/meteorite-001/">');
    expect(html).toContain('<a href="../../?id=meteorite-002">');
    expect(html).toContain("<title>GTA 6 Meteorites: all 2 locations | GTA 6 Map</title>");
    expect(html).toContain(`<link rel="canonical" href="${site}/c/meteorites/">`);
  });

  it("carries breadcrumbs for search results", () => {
    const ld = /<script type="application\/ld\+json">(.*?)<\/script>/.exec(pages.get("d/hamlet/")!)![1];
    const crumbs = (JSON.parse(ld) as { itemListElement: { name: string }[] }).itemListElement;
    expect(crumbs.map((e) => e.name)).toEqual(["Open GTA 6 Map", "Browse", "Hamlet"]);
  });
});

describe("list pages in another language", () => {
  const itLang = pageLang("it", { kinds: { meteorite: "Meteoriti" }, groups: { Collectibles: "Collezionabili" } });
  const hubs = new Map(buildHubs(items, kinds, ["Collectibles", "Places"], site, itLang));

  it("keeps the English paths, under the language's prefix in links and the canonical URL", () => {
    expect([...hubs.keys()]).toContain("c/meteorites/");
    const html = hubs.get("c/meteorites/")!;
    expect(html).toContain(`<link rel="canonical" href="${site}/it/c/meteorites/">`);
    expect(html).toContain('<a href="../../../it/l/meteorite-001/">');
    expect(html).toContain('<a href="../../../?lang=it&id=meteorite-002">');
    expect(html).toContain("<h1>GTA 6 Meteoriti</h1>");
    expect(html).toContain('<a href="../../../?lang=it">Open GTA 6 Map</a>');
  });

  it("names groups and categories in the language on the browse page", () => {
    const html = hubs.get("browse/")!;
    expect(html).toContain("<h2>Collezionabili</h2>");
    expect(html).toContain('<a href="../c/meteorites/"><bdi>Meteoriti</bdi></a>');
  });
});

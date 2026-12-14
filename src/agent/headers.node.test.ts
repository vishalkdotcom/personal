import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("Pages Functions routes contract", () => {
  it("runs Functions on document routes so Accept negotiation and 404s work", () => {
    const raw = readFileSync(resolve("public/_routes.json"), "utf8");
    const routes = JSON.parse(raw) as {
      version: number;
      include: string[];
      exclude: string[];
    };

    expect(routes.version).toBe(1);
    expect(routes.include).toEqual(["/*"]);
    expect(routes.exclude).toEqual(["/_astro/*", "/fonts/*"]);
  });

  it("sets markdown Content-Type on .md assets via Pages _headers", () => {
    const headers = readFileSync(resolve("public/_headers"), "utf8");
    expect(headers).toMatch(/\/\*\.md/);
    expect(headers).toMatch(/Content-Type:\s*text\/markdown; charset=utf-8/);
    expect(headers).toMatch(/Vary:\s*Accept/);
    expect(headers).toMatch(/^\/\*\s*$/m);
  });
});

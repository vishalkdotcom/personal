import { expect, it } from "vitest";
import { onRequest } from "../../functions/_middleware";
function request(path: string, accept = "text/html", method = "GET") {
  return onRequest({
    request: new Request("https://vishalk.com" + path, { method, headers: { Accept: accept } }),
    next: async () => new Response("passthrough"),
    env: { ASSETS: { fetch: async (request) => new Response(new URL(request.url).pathname) } },
  });
}
it.each([
  ["/favicon.svg", "/vishal.svg"],
  ["/og.png", "/vishal-kumar.png"],
  ["/resume", "/vishal-cv.pdf"],
  ["/work", "/#shelf"],
  ["/contact", "/#contact"],
  ["/about", "/#about"],
  ["/work/tools/pdfgrid/", "/#pdfgrid"],
  ["/work/tools/awesomeapps.md", "/index.md"],
  ["/work/labor-solutions/engage-reporting", "/#labor-solutions"],
  ["/work/advance-auto-parts/model-deployment-framework", "/#advance-auto-parts"],
  ["/work/tools/pdfgrid.md", "/index.md"],
])("redirects %s", async (path, target) => {
  const response = await request(path);
  expect(response.status).toBe(301);
  expect(response.headers.get("location")).toBe("https://vishalk.com" + target);
});
it.each([["/", "/index.md"]])("serves markdown for %s", async (path, sibling) => {
  const response = await request(path, "text/markdown");
  expect(response.headers.get("vary")).toContain("Accept");
  expect(await response.text()).toBe(sibling);
});
it("preserves HTML and the Pages 404 handler", async () => {
  expect(await (await request("/")).text()).toBe("passthrough");
  expect(await (await request("/missing")).text()).toBe("passthrough");
  expect((await request("/", "image/png")).status).toBe(406);
});
it.each(["POST", "GET", "HEAD"])(
  "retires contact form requests without forwarding %s",
  async (method) => {
    const response = await request("/api/contact/", "application/json", method);
    expect(response.status).toBe(410);
    expect(await response.text()).toBe("");
  },
);

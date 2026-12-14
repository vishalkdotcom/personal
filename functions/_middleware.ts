import { negotiateAccept, MARKDOWN_TYPE } from "../src/agent/accept";

const redirects: Record<string, string> = {
  "/favicon.svg": "/vishal.svg",
  "/og.png": "/vishal-kumar.png",
  "/resume": "/vishal-cv.pdf",
  "/work": "/#shelf",
  "/about": "/#about",
  "/contact": "/#contact",
  "/work/tools/awesomeapps": "/#awesomeapps",
  "/work/tools/snap2paper": "/#snap2paper",
  "/work/tools/pdfgrid": "/#pdfgrid",
  "/work/prototypes/promptsurvey": "/#promptsurvey",
  "/work/prototypes/supplychain-plus": "/#shelf",
  "/work/labor-solutions/engage-reporting": "/#labor-solutions",
  "/work/advance-auto-parts/model-deployment-framework": "/#advance-auto-parts",
  "/work/tools/photogrid": "/#shelf",
  "/work/labor-solutions/indicator-bank": "/#work",
  "/work/advance-auto-parts/measurement-framework": "/#work",
  "/work/advance-auto-parts/store-dashboard": "/#work",
};
type Context = {
  request: Request;
  next: () => Promise<Response>;
  env: { ASSETS: { fetch: (request: Request) => Promise<Response> } };
};
export async function onRequest({ request, next, env }: Context) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/$/, "") || "/";
  if (path === "/api/contact") return new Response(null, { status: 410 });
  if (!["HEAD", "GET"].includes(request.method)) return next();
  const retired = path.replace(/\.md$/, "");
  if (Object.hasOwn(redirects, retired)) {
    const destination = path.endsWith(".md") ? "/index.md" : redirects[retired];
    return Response.redirect(new URL(destination, url), 301);
  }
  if (path !== "/") return next();
  const choice = negotiateAccept(request.headers.get("Accept"));
  if (choice.kind === "not-acceptable")
    return new Response(null, { status: 406, headers: { Vary: "Accept" } });
  if (choice.type !== MARKDOWN_TYPE) return next();
  url.pathname = "/index.md";
  const asset = await env.ASSETS.fetch(new Request(url, { method: request.method }));
  return new Response(asset.body, {
    status: asset.status,
    headers: { "Content-Type": "text/markdown; charset=utf-8", Vary: "Accept" },
  });
}

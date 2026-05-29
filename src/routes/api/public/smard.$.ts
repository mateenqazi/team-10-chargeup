import { createFileRoute } from "@tanstack/react-router";

// Public proxy for SMARD.de chart_data endpoints to bypass browser CORS.
// Usage: /api/public/smard/<filter>/<region>/<file>.json
const BASE = "https://www.smard.de/app/chart_data";

export const Route = createFileRoute("/api/public/smard/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = params._splat ?? "";
        // Allow only chart_data JSON paths to avoid SSRF abuse.
        if (!/^[\w\-./]+\.json$/.test(path) || path.includes("..")) {
          return new Response("Bad request", { status: 400 });
        }
        try {
          const upstream = await fetch(`${BASE}/${path}`, { cache: "no-store" });
          const body = await upstream.text();
          return new Response(body, {
            status: upstream.status,
            headers: {
              "Content-Type": "application/json",
              "Cache-Control": "public, max-age=300",
              "Access-Control-Allow-Origin": "*",
            },
          });
        } catch (e) {
          return new Response(JSON.stringify({ error: "Upstream fetch failed" }), {
            status: 502,
            headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
          });
        }
      },
    },
  },
});